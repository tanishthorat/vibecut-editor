"use client";
import React, { useState } from "react";

import { CreditCard, AlertTriangle, Coins } from "lucide-react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import CreditPurchase from "../profilePage/creditPurchase";
import { useDispatch, useSelector } from "react-redux";
import { hideInsufficientCreditsModal } from "@/store/slices/creditsSlice";
import { useRouter } from "next/navigation";
import { RootState } from "@/store";

interface InsufficientCreditsModalProps {}

export const InsufficientCreditsModal: React.FC<
  InsufficientCreditsModalProps
> = () => {
  const dispatch = useDispatch();
  const [showCreditOption, setShowCreditOption] = useState(false);
  const onClose = () => {
    setShowCreditOption(false);
    dispatch(hideInsufficientCreditsModal());
  };

  const router = useRouter();
  const { isInsufficientCreditsModalOpen, currentTaskType } = useSelector(
    (state: RootState) => state.credits,
  );

  const handleUpgrade = () => {
    router.push("/pricing");
    dispatch(hideInsufficientCreditsModal());

    // router.push('/upgrade');
  };
  return (
    <Modal
      isOpen={isInsufficientCreditsModalOpen}
      onClose={onClose}
      placement="center"
      className="py-3 px-4 max-w-screen-sm z-[9999999]"
    >
      <ModalContent>
        {!showCreditOption && (
          <>
            <ModalHeader className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <span>Insufficient Credits</span>
            </ModalHeader>

            <ModalBody>
              <p className="text-base text-secondary-300">
                You don&apos;t have enough credits to complete {currentTaskType}
                . Please
                <span className="text-primary"> upgrade your plan</span> or{" "}
                <span className="text-primary"> purchase more credits</span> to
                continue.
              </p>
            </ModalBody>
          </>
        )}
        {showCreditOption && (
          <CreditPurchase isOpen={showCreditOption} onClose={onClose} />
        )}

        <ModalFooter className="flex items-center justify-between">
          <Button
            color="default"
            variant="light"
            onPress={onClose}
            className="mr-2"
          >
            Cancel
          </Button>
          <div className="space-x-2">
            <Button
              className="text-white font-semibold"
              color="secondary"
              variant="flat"
              onPress={() => {
                setShowCreditOption(true);
              }}
              startContent={<Coins className="h-4 w-4" />}
            >
              Top Up Credits
            </Button>
            <Button
              className="text-black font-semibold"
              color="primary"
              onPress={handleUpgrade}
              startContent={<CreditCard className="h-4 w-4" />}
            >
              Upgrade Plan
            </Button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
