"use client";
import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function CreditCard() {
  const { user } = useAuth();

  const planDisplayNames = {
    BASIC: "Basic Plan",
    STANDARD: "Standard Plan",
    PRO: "Pro Plan",
  };

  const planName = user?.plan
    ? planDisplayNames[user.plan as keyof typeof planDisplayNames]
    : "Basic Plan";
  const renewalDate = user?.subscription_renewal_date
    ? new Date(user.subscription_renewal_date).toLocaleDateString()
    : "No expiration";

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full bg-gradient-to-r from-primary-100/10 to-secondary-500/40 rounded-lg overflow-hidden cursor-pointer lg:min-w-56"
      initial={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.5 }}
      whileHover={{
        scale: 1.05,
        boxShadow:
          "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      }}
    >
      {/* Background decorative stars */}
      <motion.div
        animate={{
          rotate: 360,
          scale: [1, 1.1, 1],
        }}
        className="absolute top-2 right-4 opacity-20"
        transition={{
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
          scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Star fill="sky" size={24} />
      </motion.div>

      <motion.div
        animate={{
          rotate: -360,
          scale: [1, 1.2, 1],
        }}
        className="absolute top-1 right-12 opacity-15"
        transition={{
          rotate: { duration: 15, repeat: Infinity, ease: "linear" },
          scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Star fill="sky" size={16} />
      </motion.div>

      {/* Main content */}
      <div className="relative z-10 py-2 px-4 h-full flex flex-col justify-start text-white">
        <motion.h3
          animate={{ opacity: 1 }}
          className="text-xs font-medium text-secondary-100/80"
          initial={{ opacity: 0 }}
          transition={{ delay: 0.2 }}
        >
          Your Current Plan
        </motion.h3>

        <div className="flex items-center space-x-2 mb-8">
          <motion.div
            animate={{ scale: 1 }}
            initial={{ scale: 0 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          >
            <Star className="text-yellow-300" fill="currentColor" size={20} />
          </motion.div>

          <motion.span
            animate={{ opacity: 1, x: 0 }}
            className="text-xl font-bold"
            initial={{ opacity: 0, x: -20 }}
            transition={{ delay: 0.4 }}
          >
            {planName}
          </motion.span>
        </div>
        {/* Bottom section with dark overlay */}
        <motion.div
          animate={{ opacity: 1 }}
          className="bg-black bg-opacity-90 px-4 py-1 absolute left-0 right-0 bottom-3"
          initial={{ opacity: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-xs text-white opacity-80">
            Expires on: {renewalDate}
          </p>
        </motion.div>
      </div>

      {/* Hover effect overlay */}
      <motion.div
        className="absolute inset-0 bg-white bg-opacity-10 pointer-events-none"
        initial={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ opacity: 1 }}
      />

      {/* Animated gradient overlay */}
      <motion.div
        animate={{
          background: [
            "linear-gradient(45deg, rgba(255,255,255,0.1) 0%, transparent 50%)",
            "linear-gradient(45deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)",
            "linear-gradient(45deg, transparent 50%, rgba(255,255,255,0.1) 100%)",
          ],
        }}
        className="absolute inset-0 pointer-events-none"
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
    </motion.div>
  );
}
