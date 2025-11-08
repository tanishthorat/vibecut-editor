"use client";
import React, { useState, useEffect } from "react";
import { Lock, Save, Eye, EyeOff, AlertCircle } from "lucide-react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Spinner,
} from "@heroui/react";
import { addToast } from "@heroui/react";
import Cookies from "js-cookie";
import axios from "axios";

import { config } from "@/config";
// import axios from "@/utils/axiosInterceptor";

interface PasswordManagementFormProps {
  hasPassword?: boolean;
}

const PasswordManagementForm = ({
  hasPassword = false,
}: PasswordManagementFormProps) => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [touched, setTouched] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Mark field as touched when user starts typing
    if (!touched[field as keyof typeof touched]) {
      setTouched((prev) => ({ ...prev, [field]: true }));
    }

    // Clear errors when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(
      field,
      formData[field as keyof typeof formData],
    );

    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const validateField = (field: string, value: string): string => {
    switch (field) {
      case "currentPassword":
        if (hasPassword && !value.trim()) {
          return "Current password is required";
        }
        break;
      case "newPassword":
        if (!value.trim()) {
          return "New password is required";
        } else if (value.length < 8) {
          return "Password must be at least 8 characters long";
        } else if (!/(?=.*[a-z])/.test(value)) {
          return "Password must contain at least one lowercase letter";
        } else if (!/(?=.*[A-Z])/.test(value)) {
          return "Password must contain at least one uppercase letter";
        } else if (!/(?=.*\d)/.test(value)) {
          return "Password must contain at least one number";
        } else if (hasPassword && value === formData.currentPassword) {
          return "New password must be different from current password";
        }
        break;
      case "confirmPassword":
        if (!value.trim()) {
          return "Please confirm your new password";
        } else if (value !== formData.newPassword) {
          return "Passwords do not match";
        }
        break;
      default:
        return "";
    }

    return "";
  };

  const validateForm = (): boolean => {
    const newErrors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    };

    // Validate all fields
    if (hasPassword) {
      newErrors.currentPassword = validateField(
        "currentPassword",
        formData.currentPassword,
      );
    }
    newErrors.newPassword = validateField("newPassword", formData.newPassword);
    newErrors.confirmPassword = validateField(
      "confirmPassword",
      formData.confirmPassword,
    );

    setErrors(newErrors);
    setTouched({
      currentPassword: true,
      newPassword: true,
      confirmPassword: true,
    });

    // Check if any errors exist
    const hasErrors = Object.values(newErrors).some((error) => error !== "");

    if (hasErrors) {
      addToast({
        title: "Validation Error",
        description: "Please fix the errors below before submitting",
        color: "warning",
      });

      return false;
    }

    return true;
  };

  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    const token = Cookies.get("token");

    try {
      const response = await axios.post(
        `${config.apiUrl}/api/v1/user/update-password`,
        {
          new_password: formData.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.data;

      if (response.status === 200) {
        addToast({
          title: "Success",
          description: hasPassword
            ? "Password updated successfully"
            : "Password set successfully",
          color: "success",
        });

        // Reset form
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setTouched({
          currentPassword: false,
          newPassword: false,
          confirmPassword: false,
        });
        setErrors({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        // Handle error cases
        switch (response.status) {
          case 400:
            addToast({
              title: "Invalid Request",
              description:
                data.detail || "Please check your input and try again",
              color: "danger",
            });
            break;
          case 401:
            addToast({
              title: "Authentication Failed",
              description: "Current password is incorrect",
              color: "danger",
            });
            setErrors((prev) => ({
              ...prev,
              currentPassword: "Current password is incorrect",
            }));
            break;
          case 404:
            addToast({
              title: "User Not Found",
              description: data.detail || "User account not found",
              color: "danger",
            });
            break;
          default:
            addToast({
              title: "Error",
              description:
                data.detail || "An error occurred while updating password",
              color: "danger",
            });
        }
      }
    } catch (error) {
      // console.error("Password update error:", error);
      addToast({
        title: "Network Error",
        description: "Please check your connection and try again",
        color: "danger",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check if the form is valid
    const hasCurrentPassword =
      !hasPassword || formData.currentPassword.trim() !== "";
    const hasNewPassword = formData.newPassword.trim() !== "";
    const hasConfirmPassword = formData.confirmPassword.trim() !== "";
    const noErrors = !Object.values(errors).some((error) => error !== "");

    setIsFormValid(
      hasCurrentPassword && hasNewPassword && hasConfirmPassword && noErrors,
    );
  }, [errors, formData, hasPassword]);

  const getInputClassName = (field: keyof typeof errors) => {
    if (!touched[field]) return "";

    return errors[field]
      ? "border-red-500 focus:border-red-500"
      : "border-green-500";
  };

  return (
    <div className="flex justify-center min-h-0 w-full bg-neutral-950 rounded-b-xl h-full">
      <Card className="bg-neutral-950 shadow-none h-full w-full p-3 flex flex-col">
        <CardHeader className="flex flex-col items-start flex-shrink-0">
          <h3 className="flex items-center justify-center gap-2 text-xl">
            <Lock className="h-full w-auto text-primary-700" />
            Password {hasPassword ? "Update" : "Setup"}
          </h3>
          <p className="text-secondary-500 text-sm">
            {hasPassword
              ? "Update your existing account password securely"
              : "Set a password for your account to enable email login"}
          </p>
        </CardHeader>
        <CardBody className="flex-1 min-h-0 overflow-y-auto">
          <form
            className="space-y-4 flex flex-col justify-between h-full"
            onSubmit={handleSubmit}
          >
            <div className="space-y-4">
              {hasPassword && (
                <div className="space-y-2">
                  <label
                    className="text-secondary-200"
                    htmlFor="currentPassword"
                  >
                    Current Password *
                  </label>
                  <div className="relative">
                    <Input
                      className={getInputClassName("currentPassword")}
                      endContent={
                        <button
                          className="text-secondary-400 hover:text-secondary-200"
                          type="button"
                          onClick={() =>
                            togglePasswordVisibility("currentPassword")
                          }
                        >
                          {showPasswords.currentPassword ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}
                        </button>
                      }
                      id="currentPassword"
                      placeholder="Enter your current password"
                      type={showPasswords.currentPassword ? "text" : "password"}
                      value={formData.currentPassword}
                      onBlur={() => handleBlur("currentPassword")}
                      onChange={(e) =>
                        handleChange("currentPassword", e.target.value)
                      }
                    />
                  </div>
                  {touched.currentPassword && errors.currentPassword && (
                    <p className="text-red-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.currentPassword}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-secondary-200" htmlFor="newPassword">
                  New Password *
                </label>
                <div className="relative">
                  <Input
                    className={getInputClassName("newPassword")}
                    endContent={
                      <button
                        className="text-secondary-400 hover:text-secondary-200"
                        type="button"
                        onClick={() => togglePasswordVisibility("newPassword")}
                      >
                        {showPasswords.newPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    }
                    id="newPassword"
                    placeholder="Enter your new password"
                    type={showPasswords.newPassword ? "text" : "password"}
                    value={formData.newPassword}
                    onBlur={() => handleBlur("newPassword")}
                    onChange={(e) =>
                      handleChange("newPassword", e.target.value)
                    }
                  />
                </div>
                {touched.newPassword && errors.newPassword && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.newPassword}
                  </p>
                )}
                <div className="text-xs text-secondary-400 space-y-1">
                  <p>Password requirements:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li
                      className={
                        formData.newPassword.length >= 8 ? "text-green-500" : ""
                      }
                    >
                      At least 8 characters long
                    </li>
                    <li
                      className={
                        /(?=.*[a-z])/.test(formData.newPassword)
                          ? "text-green-500"
                          : ""
                      }
                    >
                      One lowercase letter
                    </li>
                    <li
                      className={
                        /(?=.*[A-Z])/.test(formData.newPassword)
                          ? "text-green-500"
                          : ""
                      }
                    >
                      One uppercase letter
                    </li>
                    <li
                      className={
                        /(?=.*\d)/.test(formData.newPassword)
                          ? "text-green-500"
                          : ""
                      }
                    >
                      One number
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-secondary-200" htmlFor="confirmPassword">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Input
                    className={getInputClassName("confirmPassword")}
                    endContent={
                      <button
                        className="text-secondary-400 hover:text-secondary-200"
                        type="button"
                        onClick={() =>
                          togglePasswordVisibility("confirmPassword")
                        }
                      >
                        {showPasswords.confirmPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    }
                    id="confirmPassword"
                    placeholder="Confirm your new password"
                    type={showPasswords.confirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onBlur={() => handleBlur("confirmPassword")}
                    onChange={(e) =>
                      handleChange("confirmPassword", e.target.value)
                    }
                  />
                </div>
                {touched.confirmPassword && errors.confirmPassword && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertCircle size={14} />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            <Button
              className="w-fit bg-primary-500/80 text-black font-semibold flex-shrink-0"
              disabled={!isFormValid || isLoading}
              type="submit"
            >
              {isLoading ? (
                <Spinner color="default" size="sm" />
              ) : (
                <Save className="h-4 w-4 mr-1" />
              )}
              {isLoading
                ? "Saving..."
                : hasPassword
                  ? "Update Password"
                  : "Set Password"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
};

export default PasswordManagementForm;
