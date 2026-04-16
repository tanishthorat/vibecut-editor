"use client";
import React, { useState } from "react";
import {
  CheckCircle,
  ArrowUpCircle,
  Phone,
  Sparkles,
  CreditCardIcon,
  Zap,
  MoveRight,
} from "lucide-react";
import { Button, Card, CardBody, CardHeader } from "@heroui/react";
import Link from "next/link";
import { motion } from "framer-motion";

import { STUDIO_PLAN, getAllPlans } from "@/config/pricing";
import { useAuth } from "@/hooks/useAuth";
import { CONTACT_INFO } from "@/config/contact";

interface PlanManagementFormProps {
  onUpgrade?: (planId: string) => void;
}

const PlanManagementForm = ({ onUpgrade }: PlanManagementFormProps) => {
  const { user, changeUserPlan, handleBillingMethod } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleUpgrade = async (planName: "BASIC" | "STANDARD" | "PRO") => {
    try {
      setIsLoading(true);
      setLoadingPlan(planName);
      await changeUserPlan(planName);
      onUpgrade?.(planName);
    } catch (error) {
      console.error("Failed to upgrade plan:", error);
    } finally {
      setIsLoading(false);
      setLoadingPlan(null);
    }
  };

  const handleContactUs = () => {
    window.open(`mailto:${CONTACT_INFO.supportEmail}`, "_blank");
  };

  const handleBillingManagement = async () => {
    try {
      await handleBillingMethod();
    } catch (error) {
      console.error("Failed to open billing portal:", error);
    }
  };

  // Get plans excluding BASIC for management view
  const plans = getAllPlans()
    .filter((plan) => plan.id !== "BASIC")
    .map((plan) => ({
      ...plan,
      isActive: user?.plan === plan.id,
    }));

  return (
    <div className="flex justify-center min-h-full w-full bg-neutral-950 rounded-b-xl">
      <Card className="bg-neutral-950 shadow-none h-full max-w-screen-xl w-full p-3 rounded-none">
        <CardHeader className="flex justify-between w-full">
          <div className="flex flex-col items-start justify-center">
            <h3 className="flex items-start justify-center gap-2 text-xl">
              <CreditCardIcon className="h-full w-auto text-primary" />
              Plan Management
            </h3>
            <p className="text-secondary-500 text-sm">
              Explore available plans and upgrade to a plan that suits your
              needs.
            </p>
          </div>
          <Button
            className="text-primary-500/80"
            variant="ghost"
            onPress={handleBillingManagement}
          >
            <CreditCardIcon /> Manage Billing Method
          </Button>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="grid gap-4 grid-cols-2">
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                className={`px-4 py-3 rounded-lg border relative transition-all space-y-2 ${
                  plan.isActive
                    ? "border-primary-500/80 bg-primary-900/10"
                    : "border-neutral-700/20 bg-neutral-900/20 hover:border-primary-500/50 hover:bg-neutral-900/30"
                }`}
                whileHover={{ scale: 1.01 }}
              >
                {plan.isActive && (
                  <span className="text-black font-bold text-sm flex items-center gap-1 absolute top-0 right-0 p-2 rounded-tr-lg rounded-bl-lg bg-primary-500/80">
                    <CheckCircle className="h-4 w-4" />
                    Active Plan
                  </span>
                )}

                <div className="flex flex-col lg:flex-col lg:justify-between gap-1">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="text-xl font-semibold text-white">
                        {plan.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <span className="text-xl font-bold text-secondary-200">
                          {plan.priceDisplay}
                        </span>
                        {plan.id !== "BASIC" && (
                          <span className="text-secondary-400 text-xs">
                            /month
                          </span>
                        )}
                      </div>

                      {plan.credits > 0 && (
                        <div className="flex items-center gap-1 text-primary">
                          <Zap className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            {plan.credits.toLocaleString()} credits/month
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm text-secondary-100 font-medium">
                        Features:
                      </p>
                      <div className="grid grid-cols-2 gap-x-2">
                        {plan.features.slice(0, 4).map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-1 text-sm text-secondary-400"
                          >
                            <span className="h-1 w-1 bg-white rounded-full" />
                            <span>
                              {typeof feature.text === "string"
                                ? feature.text
                                : "Advanced feature"}
                            </span>
                          </div>
                        ))}
                      </div>
                      {plan.features.length > 4 && (
                        <Link
                          className="text-primary-400 text-sm hover:text-primary-300 transition-colors flex items-center gap-2 mt-1"
                          href="/pricing"
                        >
                          View all features <MoveRight />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="absolute right-4 mt-1 flex flex-col gap-2 lg:items-end">
                    {!plan.isActive && (
                      <Button
                        className="bg-primary-500/5 border border-primary-500/90 text-primary-500/90 px-6 py-2 rounded-full font-semiboldtransition-all"
                        disabled={isLoading}
                        isLoading={loadingPlan === plan.id}
                        onPress={() => handleUpgrade(plan.id)}
                      >
                        <ArrowUpCircle />
                        {loadingPlan === plan.id
                          ? "Upgrading..."
                          : "Upgrade Now"}
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Studio Plan */}
          <motion.div
            className="p-6 rounded-lg border border-neutral-700/10 bg-neutral-900/20 relative"
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1">
                <h4 className="text-xl font-semibold text-white mb-2">
                  {STUDIO_PLAN.title}
                </h4>
                <p className="text-secondary-400 text-sm mb-4">
                  {STUDIO_PLAN.description}
                </p>
                <div className="flex items-center gap-1 text-primary">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Custom pricing & features
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 lg:items-end">
                <Button
                  className="bg-primary-500/5 border border-primary-500/90 text-primary-500/90 px-6 py-2 rounded-full font-semiboldtransition-all"
                  onPress={handleContactUs}
                >
                  <Phone className="" />
                  Contact Us
                </Button>
              </div>
            </div>
          </motion.div>
        </CardBody>
      </Card>
    </div>
  );
};

export default PlanManagementForm;
