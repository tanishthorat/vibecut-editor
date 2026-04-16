import { useAppDispatch, useAppSelector } from "@/store";
import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "@/store";
import {
  login as loginAction,
  register as registerAction,
  logout as logoutAction,
  googleLogin as googleLoginAction,
  refreshUser as refreshUserAction,
  changeUserPlan as changeUserPlanAction,
  getTransactionHistory as getTransactionHistoryAction,
  getUsageHistory as getUsageHistoryAction,
  purchaseCredits as purchaseCreditsAction,
  handleBillingMethod as handleBillingMethodAction,
  checkAuth,
  clearError,
} from "@/store/slices/authSlice";
import { useMemo } from "react";

// Optimized selector to prevent unnecessary re-renders
const selectAuthForComponents = createSelector(
  [(state: RootState) => state.auth],
  (auth) => ({
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    isInitialized: auth.isInitialized,
    hasAttemptedAuth: auth.hasAttemptedAuth,
    error: auth.error,
  }),
);

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const authState = useAppSelector(selectAuthForComponents);
  const transactions = useAppSelector((state) => state.auth.transactions);
  const usageHistory = useAppSelector((state) => state.auth.usageHistory);

  // Memoize actions to prevent re-renders
  const actions = useMemo(
    () => ({
      login: async (email: string, password: string) => {
        const result = await dispatch(loginAction({ email, password }));
        if (loginAction.rejected.match(result)) {
          throw new Error((result.payload as string) || "Login failed");
        }
        return result.payload;
      },

      register: async (email: string, password: string, name: string) => {
        const result = await dispatch(
          registerAction({ email, password, name }),
        );
        return result.payload;
      },

      logout: () => dispatch(logoutAction()),

      handleGoogleLogin: async () => {
        const result = await dispatch(googleLoginAction());
        return result.payload;
      },

      refreshUser: async () => {
        const result = await dispatch(refreshUserAction());
        return result.payload;
      },

      changeUserPlan: async (plan: "BASIC" | "STANDARD" | "PRO") => {
        const result = await dispatch(changeUserPlanAction(plan));
        return result.payload;
      },

      getTransactionHistory: async () => {
        const result = await dispatch(getTransactionHistoryAction());
        if (getTransactionHistoryAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error("Failed to fetch transaction history");
      },

      getUsageHistory: async () => {
        const result = await dispatch(getUsageHistoryAction());
        if (getUsageHistoryAction.fulfilled.match(result)) {
          return result.payload;
        }
        throw new Error("Failed to fetch usage history");
      },

      handlePurchaseCredits: async (creditPackage: any) => {
        const result = await dispatch(purchaseCreditsAction(creditPackage));
        return result.payload;
      },

      handleBillingMethod: async () => {
        const result = await dispatch(handleBillingMethodAction());
        return result.payload;
      },

      checkAuth: () => dispatch(checkAuth()),

      clearError: () => dispatch(clearError()),
    }),
    [dispatch],
  );

  return {
    ...authState,
    transactions,
    usageHistory,
    ...actions,
  };
};
