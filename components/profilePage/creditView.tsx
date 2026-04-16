import { Button, Progress, useDisclosure } from "@heroui/react";
import React from "react";
import { CrownIcon, Zap } from "lucide-react";

import CreditPurchase from "./creditPurchase";

import { PLAN_CONFIGS } from "@/config/pricing";
import { useAuth } from "@/hooks/useAuth";

export default function CreditView() {
  const { user } = useAuth();
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Plan configuration
  const planConfigs = PLAN_CONFIGS;

  const currentPlan = user?.plan || "BASIC";
  const currentPlanData = planConfigs[currentPlan as keyof typeof planConfigs];
  const credits = user?.credits || 0;
  const maxCredits = currentPlanData.credits;
  const creditUsagePercentage = Math.min((credits / maxCredits) * 100, 100);

  return (
    <>
      <div className="bg-neutral-950 py-3 px-6 rounded-2xl max-w-screen-xl w-full">
        <div className="flex items-center justify-between h-full">
          <div className="text-left">
            <h5 className="font-bold text-sm text-secondary-400 text-left mb-2">
              Current Plan
            </h5>
            <div className="text-lg font-bold text-secondary-300">
              <span className="text-primary flex gap-2">
                <CrownIcon /> {currentPlanData.name}{" "}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <h5 className="font-bold text-sm text-secondary-400 text-left mb-2">
              Credit Balance
            </h5>
            <div className="flex items-center gap-2">
              <svg
                className="icon icon-tabler icons-tabler-filled icon-tabler-coin"
                fill="currentColor"
                height={24}
                viewBox="0 0 24 24"
                width={24}
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0h24v24H0z" fill="none" stroke="none" />
                <path d="M17 3.34a10 10 0 1 1 -15 8.66l.005 -.324a10 10 0 0 1 14.995 -8.336zm-5 2.66a1 1 0 0 0 -1 1a3 3 0 1 0 0 6v2a1.024 1.024 0 0 1 -.866 -.398l-.068 -.101a1 1 0 0 0 -1.732 .998a3 3 0 0 0 2.505 1.5h.161a1 1 0 0 0 .883 .994l.117 .007a1 1 0 0 0 1 -1l.176 -.005a3 3 0 0 0 -.176 -5.995v-2c.358 -.012 .671 .14 .866 .398l.068 .101a1 1 0 0 0 1.732 -.998a3 3 0 0 0 -2.505 -1.501h-.161a1 1 0 0 0 -1 -1zm1 7a1 1 0 0 1 0 2v-2zm-2 -4v2a1 1 0 0 1 0 -2z" />
              </svg>
              <span className="text-white font-bold text-2xl">{credits}</span>
            </div>
          </div>
          <Button
            className="bg-primary text-black rounded-md"
            size="md"
            startContent={
              <svg
                className="icon icon-tabler icons-tabler-filled icon-tabler-coin"
                fill="currentColor"
                height={24}
                viewBox="0 0 24 24"
                width={24}
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0h24v24H0z" fill="none" stroke="none" />
                <path d="M17 3.34a10 10 0 1 1 -15 8.66l.005 -.324a10 10 0 0 1 14.995 -8.336zm-5 2.66a1 1 0 0 0 -1 1a3 3 0 1 0 0 6v2a1.024 1.024 0 0 1 -.866 -.398l-.068 -.101a1 1 0 0 0 -1.732 .998a3 3 0 0 0 2.505 1.5h.161a1 1 0 0 0 .883 .994l.117 .007a1 1 0 0 0 1 -1l.176 -.005a3 3 0 0 0 -.176 -5.995v-2c.358 -.012 .671 .14 .866 .398l.068 .101a1 1 0 0 0 1.732 -.998a3 3 0 0 0 -2.505 -1.501h-.161a1 1 0 0 0 -1 -1zm1 7a1 1 0 0 1 0 2v-2zm-2 -4v2a1 1 0 0 1 0 -2z" />
              </svg>
            }
            onPress={onOpen}
          >
            <span className={"text-black font-semibold"}>Add Credits</span>
          </Button>
        </div>
      </div>
      <CreditPurchase isOpen={isOpen} onClose={onClose} />
    </>
  );
}
