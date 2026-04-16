"use client";
import React, { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  Button,
  Card,
  CardBody,
  Chip,
} from "@heroui/react";
import { Coins, Zap, Star, Crown } from "lucide-react";

import { CREDIT_PACKAGES } from "@/config/pricing";
import { useAuth } from "@/hooks/useAuth";

interface CreditPurchaseProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreditPurchase({
  isOpen,
  onClose,
}: CreditPurchaseProps) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { handlePurchaseCredits } = useAuth();

  const getPackageIcon = (packageId: string) => {
    switch (packageId) {
      case "starter":
        return <Zap className="h-4 w-4" />;
      case "popular":
        return <Star className="h-4 w-4" />;
      case "value":
        return <Coins className="h-4 w-4" />;
      case "premium":
        return <Crown className="h-4 w-4" />;
      default:
        return <Coins className="h-4 w-4" />;
    }
  };

  const handlePurchase = async (pkg: (typeof CREDIT_PACKAGES)[0]) => {
    setIsLoading(true);
    setSelectedPackage(pkg.id);
    try {
      await handlePurchaseCredits(pkg.price);
      onClose();
    } catch {
    } finally {
      setIsLoading(false);
      setSelectedPackage(null);
    }
  };

  return (
    <Modal
      className="sm:max-w-2xl lg:max-w-4xl"
      classNames={{
        backdrop: "bg-black/80",
        base: "max-h-[90vh] overflow-hidden",
        wrapper: "items-center justify-center p-4",
      }}
      isOpen={isOpen}
      size="sm"
      onClose={onClose}
    >
      <ModalContent className="bg-neutral-950 border border-neutral-700/50 rounded-xl p-4 sm:p-6 lg:p-8 max-h-[85vh] flex flex-col">
        <ModalHeader className="text-center pb-2 sm:pb-3 flex-shrink-0">
          <div className="w-full text-center">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">
              Purchase Credits
            </h2>
            <p className="text-secondary-300 text-xs sm:text-sm">
              Choose the perfect credit package for your needs
            </p>
          </div>
        </ModalHeader>

        <ModalBody className="px-2 sm:px-4 py-2 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {CREDIT_PACKAGES.map((pkg) => (
              <Card
                key={pkg.id}
                className={`
                  relative cursor-pointer transition-all duration-200
                  bg-neutral-950 border border-neutral-500/50 hover:scale-[1.02]
                `}
              >
                <CardBody className="p-2 sm:p-3 pt-3 sm:pt-4">
                  <div className="text-center space-y-2 sm:space-y-3 h-full flex flex-col">
                    {/* Icon and Badge */}
                    <div className="flex items-center justify-center gap-1 sm:gap-1.5 min-h-[18px] sm:min-h-[20px]">
                      <Chip
                        className="text-xs px-2 sm:px-4 py-1 sm:py-1.5 font-semibold"
                        color="default"
                        size="sm"
                        variant="flat"
                      >
                        <div className="flex gap-1">
                          <span className="text-primary">
                            {getPackageIcon(pkg.id)}
                          </span>
                          <span className="text-xs">{pkg.badge}</span>
                        </div>
                      </Chip>
                    </div>

                    {/* Price */}
                    <div className="min-h-[20px] sm:min-h-[24px] flex items-center justify-center">
                      <div className="text-lg sm:text-xl font-bold text-white">
                        ${pkg.price}
                      </div>
                    </div>

                    {/* Credits */}
                    <div className="space-y-1 flex-1 flex flex-col justify-center">
                      <div className="flex items-center justify-center gap-1">
                        <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-500">
                          {pkg.credits >= 1000
                            ? `${pkg.credits / 1000}k`
                            : pkg.credits}
                        </span>
                        <span className="text-xs line-through text-gray-500">
                          {pkg.originalCredits >= 1000
                            ? `${pkg.originalCredits / 1000}k`
                            : pkg.originalCredits}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-gray-300">
                        credits
                      </div>
                    </div>

                    {/* Select Button - Consistent positioning */}
                    <div className="mt-1 sm:mt-2">
                      <Button
                        className="font-semibold text-xs sm:text-sm text-black w-full"
                        color="primary"
                        disabled={isLoading}
                        isLoading={isLoading && selectedPackage === pkg.id}
                        size="sm"
                        onPress={() => handlePurchase(pkg)}
                      >
                        {isLoading && selectedPackage === pkg.id
                          ? "Processing..."
                          : "Buy Credits"}
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
