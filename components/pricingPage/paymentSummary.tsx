import { Button } from "@heroui/button";
import { motion, Variants } from "framer-motion";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/utils/cn";
import { getPlanDetailsFromPrice } from "@/config/pricing";
import { useAuth } from "@/hooks/useAuth";
import { Transaction } from "@/store/slices/authSlice";
import { CONTACT_INFO } from "@/config/contact";

interface PaymentSummaryProps {
  status?: "success" | "failed";
  onGotIt?: () => void;
  onSubmitAnother?: () => void;
}

export default function PaymentSummary({
  status = "success",
  onGotIt,
  onSubmitAnother,
}: PaymentSummaryProps) {
  const { getTransactionHistory } = useAuth();
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(
    null,
  );
  const [isLoadingTransaction, setIsLoadingTransaction] = useState(true);

  useEffect(() => {
    const fetchLastTransaction = async () => {
      try {
        setIsLoadingTransaction(true);

        const data = await getTransactionHistory();

        setLastTransaction(data[0] || null);
      } catch {
      } finally {
        setIsLoadingTransaction(false);
      }
    };

    fetchLastTransaction();
  }, []);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);

      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }

      // Get user's current timezone
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: userTimeZone,
      });
    } catch {
      return "Invalid Date";
    }
  };

  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);

      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return "Invalid Time";
      }

      // Get user's current timezone
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: userTimeZone,
      });
    } catch {
      return "Invalid Time";
    }
  };

  // Get transaction details using the enhanced function
  const getTransactionData = () => {
    if (!lastTransaction) {
      return null;
    }

    const transactionDetails = getPlanDetailsFromPrice(
      lastTransaction.amount,
      lastTransaction.operation,
    );

    let displayInfo = "";
    let creditsDisplay = "";

    // Format display info based on transaction type
    if (transactionDetails.type === "subscription") {
      displayInfo = transactionDetails.planName;
      creditsDisplay = transactionDetails.credits;
    } else if (transactionDetails.type === "credit_purchase") {
      displayInfo = `Credit Package - ${lastTransaction.credits_added}`;
      // Show bonus credits if available
      if (
        transactionDetails.bonusCredits &&
        transactionDetails.originalCredits
      ) {
        creditsDisplay = `${lastTransaction.credits_added}`;
      } else {
        creditsDisplay = transactionDetails.credits;
      }
    } else {
      // Fallback for unknown transaction types
      displayInfo = lastTransaction.operation.replace(/_/g, " ");
      creditsDisplay = `${lastTransaction.credits_added} credits`;
    }

    return {
      transactionId: lastTransaction.id,
      paymentDate: formatDate(lastTransaction.created_at),
      paymentTime: formatTime(lastTransaction.created_at),
      operation: lastTransaction.operation,
      planName: transactionDetails.planName,
      displayInfo: displayInfo,
      billingAmount: lastTransaction.amount,
      creditsIncluded: creditsDisplay,
      accountStatus: "Active",
      badge: transactionDetails.badge,
      type: transactionDetails.type,
      errorMessage:
        "Payment declined by your bank. Please verify your card details and try again.",
      errorCode: "DECLINED_INSUFFICIENT_FUNDS",
      errorReference: `ERR-${lastTransaction.id}`,
    };
  };

  const transactionData = getTransactionData();

  const supportData = {
    supportEmail: CONTACT_INFO.supportEmail,
    billingEmail: CONTACT_INFO.billingEmail,
  };

  const uiMessages = {
    success: {
      title: "Payment Successful!",
      subtitle:
        "You can now start creating amazing trailers and videos with your credits.",
      primaryButton: "Start Creating",
      secondaryButton: "Got It",
    },
    failed: {
      title: "Payment Failed",
      subtitle:
        "We couldn't process your payment. Please try again or contact support if the issue persists.",
      primaryButton: "Try Again",
      secondaryButton: "Back to Plans",
    },
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const iconVariants: Variants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15,
      },
    },
  };

  const isSuccess = status === "success";
  const currentMessages = isSuccess ? uiMessages.success : uiMessages.failed;

  // Show loading state while fetching transaction
  if (isLoadingTransaction) {
    return (
      <div className="bg-neutral-950 flex items-center justify-center min-h-screen p-4">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4" />
          <p>Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-neutral-950 flex items-center justify-center min-h-screen p-4",
      )}
    >
      <motion.div
        animate="visible"
        className={cn(
          " rounded-3xl shadow-2xl flex overflow-hidden w-full max-w-6xl  md:flex-row flex-col",
          isSuccess
            ? "bg-neutral-900"
            : "bg-rose-500/30 border border-rose-500/50",
          !transactionData && "max-w-2xl",
        )}
        initial="hidden"
        variants={containerVariants}
      >
        {/* Left Panel - Status Message */}
        {transactionData && (
          <div
            className={cn(
              "w-full md:w-1/2 py-6 px-4 md:p-12 flex flex-col items-center justify-center bg-neutral-950/80",
            )}
          >
            <motion.div
              className={cn(
                "flex justify-center mb-8 rounded-full p-2",
                isSuccess ? "bg-primary-500/10" : "bg-rose-500/10",
              )}
              variants={itemVariants}
            >
              <motion.div
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                  isSuccess
                    ? "bg-primary-600 shadow-primary-500/30"
                    : "bg-rose-600 shadow-rose-500/30"
                }`}
                variants={iconVariants}
              >
                {isSuccess ? (
                  <Check className="w-10 h-10 text-white stroke-[3]" />
                ) : (
                  <X className="w-10 h-10 text-white stroke-[3]" />
                )}
              </motion.div>
            </motion.div>

            <motion.h2
              className="text-2xl font-semibold text-white mb-3 text-center"
              variants={itemVariants}
            >
              {currentMessages.title}
            </motion.h2>

            <motion.p
              className={cn(
                "text-neutral-300 text-center mb-8",
                isSuccess ? "text-neutral-300" : "text-neutral-600",
              )}
              variants={itemVariants}
            >
              {currentMessages.subtitle}
            </motion.p>

            <motion.div className="w-full space-y-3" variants={itemVariants}>
              {isSuccess ? (
                <Button
                  className="w-full bg-primary-500 hover:bg-primary-700 text-black font-semibold py-3 px-4 rounded-lg transition duration-150 transform hover:scale-[1.02]"
                  onPress={onGotIt}
                >
                  {currentMessages.primaryButton}
                </Button>
              ) : (
                <>
                  <Button
                    className="w-full bg-primary-500 hover:bg-primary-700 text-black font-semibold py-3 px-4 rounded-lg transition duration-150 transform hover:scale-[1.02]"
                    onPress={onSubmitAnother}
                  >
                    {currentMessages.primaryButton}
                  </Button>
                  <Button
                    className="w-full border-neutral-600 text-neutral-300 hover:bg-neutral-700 py-3 px-4 rounded-lg transition duration-150"
                    variant="bordered"
                    onPress={onGotIt}
                  >
                    {currentMessages.secondaryButton}
                  </Button>
                </>
              )}
            </motion.div>

            {isSuccess && (
              <motion.div
                className="mt-6 p-4 bg-neutral-900/50 border border-neutral-700/50 rounded-lg w-full"
                variants={itemVariants}
              >
                <div className="flex justify-between items-center mb-3">
                  <p className="text-neutral-200 text-sm font-medium">
                    Receipt & Support
                  </p>
                </div>
                <div className="space-y-2 text-xs text-neutral-300">
                  <p>• Support: {supportData.supportEmail}</p>
                  <p>• Billing questions: {supportData.billingEmail}</p>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Right Panel - Payment Summary */}
        <div
          className={cn(
            "w-full md:w-1/2 py-6 px-4 md:p-4 bg-neutral-950/80 relative",
            !transactionData && "md:w-full",
          )}
        >
          <div className="bg-transparent md:bg-neutral-950 rounded-3xl md:p-6">
            <motion.div
              className="flex justify-between items-center mb-6"
              variants={itemVariants}
            >
              <h3 className="text-xl font-semibold text-primary-400">
                Payment Details
              </h3>
              {isSuccess && transactionData && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                  <span className="text-primary-400 text-sm font-medium">
                    Confirmed
                  </span>
                </div>
              )}
            </motion.div>

            {!transactionData ? (
              <motion.div
                className="flex flex-col items-center justify-center py-12"
                variants={itemVariants}
              >
                <div className="w-16 h-16 rounded-full bg-neutral-800/50 border border-neutral-700/50 flex items-center justify-center mb-4">
                  <svg
                    className="w-8 h-8 text-neutral-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </div>
                <h4 className="text-neutral-300 text-lg font-medium mb-2">
                  No Transaction Found
                </h4>
                <p className="text-neutral-500 text-sm text-center mb-6">
                  We couldn&apos;t find any transaction details for this
                  payment.
                </p>
                <Button
                  className="w-auto bg-primary-500 hover:bg-primary-700 text-black font-semibold py-3 px-4 rounded-lg transition duration-150 transform hover:scale-[1.02] mb-8"
                  onPress={onSubmitAnother}
                >
                  Go To Dashboard
                </Button>
                <div className="w-full p-4 bg-neutral-900/50 border border-neutral-700/50 rounded-lg">
                  <div className="space-y-2 text-xs text-neutral-400">
                    <p>
                      • If you just made a payment, it may take a few minutes to
                      appear
                    </p>
                    <p>• Contact support if you believe this is an error</p>
                    <p>• Support: {supportData.supportEmail}</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Existing transaction details UI */}
                {isSuccess && (
                  <>
                    <motion.div
                      className="mb-6 p-4 bg-primary-500/10 border border-primary-500/20 rounded-lg"
                      variants={itemVariants}
                    >
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <p className="text-xs text-primary-300 mb-1">
                            Transaction ID
                          </p>
                          <p className="text-white/90 font-mono font-bold text-base">
                            {transactionData.transactionId}
                          </p>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div className="mb-6" variants={itemVariants}>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-primary-300 mb-1">
                            Payment Date
                          </p>
                          <p className="text-neutral-200 font-medium">
                            {transactionData.paymentDate}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-primary-300 mb-1">
                            Payment Time
                          </p>
                          <p className="text-neutral-200 font-medium">
                            {transactionData.paymentTime}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <motion.div className="mb-6" variants={itemVariants}>
                    <p className="text-sm text-primary-300 mb-1">Type</p>
                    <p className="text-neutral-200 font-medium">
                      {transactionData.operation.replace(/_/g, " ")}
                    </p>
                  </motion.div>
                  <motion.div className="mb-8" variants={itemVariants}>
                    <p className="text-sm text-primary-300 mb-1">
                      {transactionData.type === "subscription"
                        ? "Plan"
                        : "Purchase"}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-neutral-200 font-medium">
                        {transactionData.displayInfo}
                      </p>
                    </div>
                  </motion.div>
                </div>

                <motion.div className="space-y-3 mb-6" variants={itemVariants}>
                  <div className="flex justify-between items-center">
                    <p className="text-neutral-200">
                      {transactionData.type === "subscription"
                        ? "Plan Price"
                        : "Package Price"}
                    </p>
                    <p className="text-primary-100 font-medium">
                      ${transactionData.billingAmount.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-neutral-200">Credits Included</p>
                    <p className="text-primary-100 font-medium">
                      {transactionData.creditsIncluded}
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  className="border-t border-gray-200 pt-4 mb-6"
                  variants={itemVariants}
                >
                  <div className="flex justify-between items-center">
                    <p className="text-white">Subtotal</p>
                    <p className="text-primary-400 font-bold text-lg">
                      ${transactionData.billingAmount.toFixed(2)}
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  className="border-t border-gray-200 pt-6"
                  variants={itemVariants}
                >
                  <div className="flex justify-between items-center">
                    <p className="text-white text-sm">
                      {isSuccess ? "Total Paid" : "Total Amount"}
                    </p>
                    <p
                      className={`font-bold text-3xl ${
                        isSuccess ? "text-primary-400" : "text-neutral-300"
                      }`}
                    >
                      ${transactionData.billingAmount.toFixed(2)}
                    </p>
                  </div>
                </motion.div>

                {!isSuccess && (
                  <motion.div
                    className="mt-6 p-4 bg-rose-900/20 border border-rose-600/30 rounded-lg"
                    variants={itemVariants}
                  >
                    <p className="text-rose-400 text-sm font-medium mb-2">
                      Error Details:
                    </p>
                    <p className="text-rose-300 text-xs mb-3">
                      {transactionData.errorMessage}
                    </p>
                    <div className="text-xs text-rose-400">
                      <p>Error Code: {transactionData.errorCode}</p>
                      <p>Reference: {transactionData.errorReference}</p>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
