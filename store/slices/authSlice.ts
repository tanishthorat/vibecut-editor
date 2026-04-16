import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";
import { addToast } from "@heroui/react";
import { signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";

import { setCredits } from "./creditsSlice";

import { auth } from "@/utils/firebase";
import { config } from "@/config";
import User from "@/models/user";

export interface Transaction {
  id: string;
  amount: number;
  credits_added: number;
  created_at: string;
  receipt_url: string;
  transaction_id: string;
  uid: string;
  operation: string;
}

export interface UsageHistory {
  id: string;
  uid: string;
  credits: number;
  updated_at: string;
  used_at: string;
  operation: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  hasAttemptedAuth: boolean;
  transactions: Transaction[];
  usageHistory: UsageHistory[];
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  hasAttemptedAuth: false,
  transactions: [],
  usageHistory: [],
  error: null,
};

// Async thunks
export const checkAuth = createAsyncThunk(
  "auth/checkAuth",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        return null;
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/user/verify-token?access_token=${token}`,
      );

      if (response.status !== 200) {
        Cookies.remove("token", {
          path: "/",
          sameSite: "lax",
          secure: true,
        });

        return null;
      }

      // Get user data
      const userResponse = await axios.get(
        `${config.apiUrl}/api/v1/user/get_user`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (userResponse.data.user?.credits !== undefined) {
        dispatch(setCredits(userResponse.data.user.credits));
      }

      return userResponse.data.user || userResponse.data;
    } catch {
      Cookies.remove("token", {
        path: "/",
        sameSite: "lax",
        secure: true,
      });

      return rejectWithValue("Authentication failed");
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await axios.post(`${config.apiUrl}/api/v1/user/login`, {
        email,
        password,
      });

      if (response.status !== 200) {
        addToast({
          description: response.data.detail,
          color: "warning",
        });

        return rejectWithValue(response.data.detail);
      }

      Cookies.set("token", response.data.access_token, {
        expires: 7,
        path: "/",
        sameSite: "lax",
        secure: true,
      });

      // Get callback URL and redirect
      const urlParams = new URLSearchParams(window.location.search);
      const callbackUrl = urlParams.get("callbackUrl") || "/dashboard";
      const decodedCallbackUrl = decodeURIComponent(callbackUrl);

      setTimeout(() => {
        window.location.href = decodedCallbackUrl;
      }, 100);

      return response.data.user;
    } catch (error: any) {
      addToast({
        description: error.response?.data?.detail,
        color: "danger",
      });
      const errorMessage =
        error.response?.data?.detail || error.message || "Login failed";

      return rejectWithValue(errorMessage);
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (
    {
      email,
      password,
      name,
    }: { email: string; password: string; name: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await axios.post(
        `${config.apiUrl}/api/v1/user/register`,
        {
          email,
          password,
          name,
        },
      );

      if (response.status !== 200) {
        addToast({
          description: response.data.detail,
          color: "warning",
        });

        return rejectWithValue(response.data.detail);
      }

      Cookies.set("token", response.data.access_token, {
        expires: 7,
        path: "/",
        sameSite: "lax",
        secure: true,
      });

      if (response.data.user?.uid) {
        localStorage.setItem(`new_user_${response.data.user.uid}`, "true");
      }

      setTimeout(() => {
        window.location.href = "/auth/customization";
      }, 100);

      return response.data.user;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || "Registration failed";

      return rejectWithValue(errorMessage);
    }
  },
);

export const googleLogin = createAsyncThunk(
  "auth/googleLogin",
  async (_, { rejectWithValue }) => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const token = await result.user.getIdToken();

      if (!token) {
        throw new Error("No Google ID token found.");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/user/google-signin`,
        {
          token,
        },
      );

      if (response.status === 200) {
        Cookies.set("token", response.data.access_token, {
          expires: 7,
          path: "/",
          sameSite: "lax",
          secure: true,
        });

        if (response.data.user?.uid) {
          localStorage.setItem(`new_user_${response.data.user.uid}`, "true");
        }

        const urlParams = new URLSearchParams(window.location.search);
        const callbackUrl = urlParams.get("callbackUrl") || "/dashboard";
        const decodedCallbackUrl = decodeURIComponent(callbackUrl);

        setTimeout(() => {
          window.location.href = decodedCallbackUrl;
        }, 100);

        return response.data.user;
      } else {
        addToast({
          description: response.data.detail || "Google login failed",
          color: "warning",
        });

        return rejectWithValue("Google login failed");
      }
    } catch {
      addToast({
        description: "Google login failed",
        color: "warning",
      });

      return rejectWithValue("Google login failed");
    }
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      Cookies.remove("token", {
        path: "/",
        sameSite: "lax",
        secure: true,
      });

      await signOut(auth);

      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", "/");

        window.history.pushState(null, "", "/");

        window.location.href = "/";
      }

      return null;
    } catch {
      return rejectWithValue("Logout failed");
    }
  },
);

export const refreshUser = createAsyncThunk(
  "auth/refreshUser",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/user/get_user`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.user?.credits !== undefined) {
        dispatch(setCredits(response.data.user.credits));
      }

      if (response.status === 200) {
        return response.data.user || response.data;
      } else {
        throw new Error("Failed to fetch user data");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        Cookies.remove("token", {
          path: "/",
          sameSite: "lax",
          secure: true,
        });
      }

      return rejectWithValue("Failed to refresh user data");
    }
  },
);

export const changeUserPlan = createAsyncThunk(
  "auth/changeUserPlan",
  async (plan: "BASIC" | "STANDARD" | "PRO", { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        const callbackUrl = encodeURIComponent(
          `/pricing?plan=${plan.toLowerCase()}&executePlan=true`,
        );

        window.location.href = `/auth/signin?callbackUrl=${callbackUrl}`;

        return rejectWithValue("Authentication required");
      }

      const planUpperCase = plan.toUpperCase();
      const response = await axios.patch(
        `${config.apiUrl}/api/v1/user/plan`,
        {
          plan_name: planUpperCase,
          success_url: `${window.location.origin}/payment`,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        if (!response.data.stripe_payment_url) {
          window.location.href = "/dashboard";
        } else {
          window.location.href =
            response.data.stripe_payment_url || "/dashboard";
        }

        sessionStorage.removeItem("pendingPlanChange");

        return response.data;
      } else {
        throw new Error("Failed to update plan");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          addToast({
            description: "Authentication failed. Please login again.",
            color: "danger",
          });
        } else if (error.response?.status === 400) {
          addToast({
            description:
              error.response.data?.detail || "Invalid plan selection",
            color: "warning",
          });
        } else {
          addToast({
            description: "Failed to update plan. Please try again.",
            color: "danger",
          });
        }
      } else {
        addToast({
          description: "An unexpected error occurred",
          color: "danger",
        });
      }

      return rejectWithValue("Failed to change plan");
    }
  },
);

export const getTransactionHistory = createAsyncThunk(
  "auth/getTransactionHistory",
  async (_, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/user/billings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        return response.data.billings || [];
      } else {
        throw new Error("Failed to fetch transaction history");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        addToast({
          description: "Authentication failed. Please login again.",
          color: "danger",
        });
      } else {
        addToast({
          description: "Failed to fetch transaction history",
          color: "danger",
        });
      }

      return rejectWithValue("Failed to fetch transaction history");
    }
  },
);

export const getUsageHistory = createAsyncThunk(
  "auth/getUsageHistory",
  async (_, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get(
        `${config.apiUrl}/api/v1/user/usage-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        return response.data.usages || [];
      } else {
        throw new Error("Failed to fetch usage history");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        addToast({
          description: "Authentication failed. Please login again.",
          color: "danger",
        });
      } else {
        addToast({
          description: "Failed to fetch usage history",
          color: "danger",
        });
      }

      return rejectWithValue("Failed to fetch usage history");
    }
  },
);

export const purchaseCredits = createAsyncThunk(
  "auth/purchaseCredits",
  async (creditPackage: any, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        addToast({
          description: "Please login to purchase credits",
          color: "danger",
        });

        return rejectWithValue("Authentication required");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/user/purchase-credits`,
        {
          price: creditPackage,
          success_url: `${process.env.NEXT_PUBLIC_FRONTEND_URL || window.location.origin}/payment`,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status === 200 && response.data.stripe_payment_url) {
        window.location.href = response.data.stripe_payment_url;

        return response.data;
      } else {
        throw new Error("Failed to create checkout session");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        addToast({
          description:
            error.response?.data?.detail || "Failed to process purchase",
          color: "danger",
        });
      } else {
        addToast({
          description: "An unexpected error occurred",
          color: "danger",
        });
      }

      return rejectWithValue("Purchase failed");
    }
  },
);

export const handleBillingMethod = createAsyncThunk(
  "auth/handleBillingMethod",
  async (_, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        addToast({
          description: "Please login to manage billing",
          color: "danger",
        });

        return rejectWithValue("Authentication required");
      }

      const response = await axios.post(
        `${config.apiUrl}/api/v1/user/update-payment-info`,
        {
          return_url: `${window.location.origin}/profile`,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status === 200 && response.data.stripe_portal_url) {
        window.location.href = response.data.stripe_portal_url;

        return response.data;
      } else {
        throw new Error("Failed to create billing portal session");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          addToast({
            description:
              "No active subscription found. Please subscribe to a plan first.",
            color: "warning",
          });
        } else if (error.response?.status === 401) {
          addToast({
            description: "Authentication failed. Please login again.",
            color: "danger",
          });
        } else {
          addToast({
            description:
              error.response?.data?.detail || "Failed to access billing portal",
            color: "danger",
          });
        }
      } else {
        addToast({
          description: "An unexpected error occurred",
          color: "danger",
        });
      }

      return rejectWithValue("Billing management failed");
    }
  },
);

// Auth slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
        state.hasAttemptedAuth = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isInitialized = true;
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
        state.error = null;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.isLoading = false;
        state.isInitialized = true;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
      })

      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isInitialized = true;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Google Login
      .addCase(googleLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.transactions = [];
        state.usageHistory = [];
        state.error = null;
      })

      // Refresh User
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(refreshUser.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Transaction History
      .addCase(getTransactionHistory.fulfilled, (state, action) => {
        state.transactions = action.payload;
      })
      .addCase(getTransactionHistory.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Usage History
      .addCase(getUsageHistory.fulfilled, (state, action) => {
        state.usageHistory = action.payload;
      })
      .addCase(getUsageHistory.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setUser, setInitialized } = authSlice.actions;
export default authSlice.reducer;
