"use client";

import * as React from "react";
import { useState } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import {
  EyeFilledIcon,
  EyeSlashFilledIcon,
  GoogleIcon,
} from "@/components/icons";
import AuthBackground from "@/components/backgrounds/auth_bg";
import { b2, h6 } from "@/components/primitives";
import { Logo } from "@/components/logo";
import { useAuth } from "@/hooks/useAuth";

export default function SignInPage() {
  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);
  const router = useRouter();
  const { login, handleGoogleLogin } = useAuth();

  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [authError, setAuthError] = useState("");

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setEmail(value);
    setEmailError("");
    setAuthError("");
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setPassword(value);
    setPasswordError("");
    setAuthError("");
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      return "Email is required";
    } else if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }

    return "";
  };

  const validatePassword = (password: string) => {
    if (!password) {
      return "Password is required";
    } else if (password.length < 6) {
      return "Password must be at least 6 characters";
    }

    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const emailValidationError = validateEmail(email);
    const passwordValidationError = validatePassword(password);

    setEmailError(emailValidationError);
    setPasswordError(passwordValidationError);

    if (!emailValidationError && !passwordValidationError) {
      try {
        setIsEmailLoading(true);
        await login(email, password);
      } catch (error: any) {
        if (error.response) {
          const errorMessage =
            error.response.data?.message || error.response.data?.detail;

          setAuthError(errorMessage || "An error occurred during login");
        } else if (error.message) {
          setAuthError(error.message);
        } else {
          setAuthError("An unexpected error occurred");
        }
      } finally {
        setIsEmailLoading(false);
      }
    }
  };

  const handleGoogleLoginClick = async () => {
    try {
      setIsGoogleLoading(true);
      await handleGoogleLogin();
    } catch (error) {
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="bg-black min-h-screen text-white ">
      <AuthBackground>
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="relative z-20 h-full flex justify-center"
          initial={{ opacity: 0, y: 20 }}
          transition={{
            type: "spring",
            stiffness: 70,
            damping: 20,
          }}
          viewport={{ once: true }}
          whileInView={{ opacity: 1 }}
        >
          <div className="border border-primary-500 shadow-[0px_0px_15px_0px_rgba(158,255,62,0.25)] backdrop-blur-[17.45px] w-[666px] m-auto px-[90px] py-[32px] bg-[#0A0A0A] rounded-[36px] flex flex-col items-center justify-center max-h-[934px]">
            <Logo className="mt-3 mb-5" height={60} width={200} />
            <div className="flex flex-col mt-4 gap-5 w-full justify-center">
              <h6 className={h6({ class: "text-center" })}>
                Welcome to Ascensions Studio!
              </h6>
              {authError && (
                <div className="w-full max-w-[666px] p-3 bg-red-500/10 border border-red-500 rounded-lg">
                  <p className={b2({ class: "text-red-500 text-center" })}>
                    {authError}
                  </p>
                </div>
              )}
              <form
                noValidate
                className="flex flex-col gap-4"
                onSubmit={handleSubmit}
              >
                <Input
                  autoComplete="off"
                  classNames={{
                    input: "text-base tracking-wide",
                    label: "text-base tracking-wide",
                    inputWrapper: emailError ? "border-red-500" : "",
                    errorMessage: "text-red-500 text-xs mt-1",
                  }}
                  errorMessage={emailError}
                  isInvalid={!!emailError}
                  label="Email Address"
                  type="email"
                  value={email}
                  variant="bordered"
                  onChange={handleEmailChange}
                />

                <Input
                  classNames={{
                    input: "text-base tracking-wide",
                    mainWrapper: "flex items-center",
                    label: "text-base tracking-wide",
                    innerWrapper: "flex items-center justify-center",
                    inputWrapper: passwordError ? "border-red-500" : "",
                    errorMessage: "text-red-500 text-xs mt-1",
                  }}
                  endContent={
                    <button
                      aria-label="toggle password visibility"
                      className="focus:outline-none h-full"
                      type="button"
                      onClick={toggleVisibility}
                    >
                      {isVisible ? (
                        <EyeSlashFilledIcon className="color-black" />
                      ) : (
                        <EyeFilledIcon className="fill-[b9b9b9]" />
                      )}
                    </button>
                  }
                  errorMessage={passwordError}
                  isInvalid={!!passwordError}
                  label="Password"
                  type={isVisible ? "text" : "password"}
                  value={password}
                  variant="bordered"
                  onChange={handlePasswordChange}
                />
                {/* <Link
                  className={b3({ class: "text-right hover:underline" })}
                  href={""}
                >
                  Forgot Password
                </Link> */}
                <Button
                  className="mt-2 text-[#0A0A0A] text-base font-semibold bg-primary-500 py-3 px-6 rounded-[36px] h-full"
                  disabled={isEmailLoading || isGoogleLoading}
                  isLoading={isEmailLoading}
                  type="submit"
                >
                  {isEmailLoading ? "Logging in..." : "Login"}
                </Button>
                <div className="flex flex-row w-full justify-center items-center gap-4  mt-3">
                  <hr className="h-[1px] w-full stroke-none border-none bg-secondary-400" />
                  <span className="text-secondary-400">OR</span>
                  <hr className="h-[1px] w-full stroke-none border-none bg-secondary-400" />
                </div>
                <div className="mt-3">
                  <Button
                    className="w-full bg-[#1A1A1A] rounded-lg border border-[#ffffff40] text-base py-3 px-6 h-full"
                    disabled={isEmailLoading || isGoogleLoading}
                    isLoading={isGoogleLoading}
                    startContent={
                      !isGoogleLoading ? <GoogleIcon size={20} /> : null
                    }
                    onPress={handleGoogleLoginClick}
                  >
                    {isGoogleLoading
                      ? "Signing in with Google..."
                      : "Continue with Google"}
                  </Button>
                </div>
                <div className="mt-3 w-full text-center">
                  <span className={b2()}>New for Ascensions Studio? </span>
                  <Link
                    className={b2({
                      class: "text-primary-500 hover:underline",
                    })}
                    href="/auth/signup"
                  >
                    Register
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </AuthBackground>
    </main>
  );
}
