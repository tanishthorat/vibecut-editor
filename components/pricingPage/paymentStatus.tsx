"use client";
import { motion } from "framer-motion";

import PaymentSummary from "./paymentSummary";

export default function PaymentStatus() {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div
        animate="visible"
        className="w-full"
        initial="hidden"
        variants={containerVariants}
      >
        <PaymentSummary
          onGotIt={() => (window.location.href = "/dashboard")}
          onSubmitAnother={() => (window.location.href = "/dashboard")}
        />
      </motion.div>
    </div>
  );
}
