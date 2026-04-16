"use client";

import {
  Modal,
  ModalContent,
  Button,
  Textarea,
  ModalHeader,
  ModalBody,
  addToast,
  Tooltip,
} from "@heroui/react";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Check, X } from "lucide-react";
import { motion } from "framer-motion";

import { config } from "@/config";
import Rate1 from "@/public/svg/rating-1.svg";
import Rate2 from "@/public/svg/rating-2.svg";
import Rate3 from "@/public/svg/rating-3.svg";
import Rate4 from "@/public/svg/rating-4.svg";
import Rate5 from "@/public/svg/rating-5.svg";
import { cn } from "@/utils/cn";

interface FeedbackFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: () => void;
  onSkip?: () => void; // New prop for skip functionality
  isMandatory?: boolean;
  showSkipOption?: boolean; // New prop to control skip button visibility
}

export default function FeedbackForm({
  isOpen,
  onClose,
  onSubmit,
  onSkip,
  isMandatory = false,
  showSkipOption = false,
}: FeedbackFormProps) {
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const ratings = [
    {
      value: 1,
      emoji: <Rate1 className="scale-150 rounded-full" />,
      label: "Very Bad",
    },
    {
      value: 2,
      emoji: <Rate2 className="scale-150 rounded-full" />,
      label: "Bad",
    },
    {
      value: 3,
      emoji: <Rate3 className="scale-150 rounded-full" />,
      label: "Medium",
    },
    {
      value: 4,
      emoji: <Rate4 className="scale-150 rounded-full" />,
      label: "Good",
    },
    {
      value: 5,
      emoji: <Rate5 className="scale-150 rounded-full" />,
      label: "Excellent",
    },
  ];

  const handleSubmit = async () => {
    if (!selectedRating) return;

    setIsSubmitting(true);

    try {
      const response = await axios.post(
        `${config.apiUrl}/api/v1/feedback/create`,
        {
          message: message.trim() || undefined,
          rating: selectedRating,
        },
      );

      if (response.status === 200 || response.status === 201) {
        // Show success state
        setIsSuccess(true);

        // Auto close after 1.5 seconds and trigger download
        setTimeout(() => {
          // Reset form
          setSelectedRating(null);
          setMessage("");
          setIsSuccess(false);

          // Call the onSubmit callback if provided
          if (onSubmit) {
            onSubmit();
          } else {
            onClose();
          }
        }, 1500);
      }
    } catch (error) {
      addToast({
        title: "Feedback not submitted",
        description: "Please try again to submit feedback.",
        color: "danger",
      });
      setIsSubmitting(false); // Only reset on error
    }
    // Don't reset isSubmitting on success - let the timeout handle it
  };

  const handleClose = () => {
    if (!isSubmitting && !isSuccess) {
      setSelectedRating(null);
      setMessage("");
      onClose();
    }
  };

  const handleSkip = () => {
    if (!isSubmitting && !isSuccess && onSkip) {
      setSelectedRating(null);
      setMessage("");
      onSkip();
    }
  };

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setIsSuccess(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  return (
    <Modal
      hideCloseButton
      classNames={{
        backdrop: "bg-black/50",
        base: "border-none",
      }}
      isDismissable={!isMandatory && !isSuccess}
      isOpen={isOpen}
      size="md"
      onClose={isMandatory || isSuccess ? undefined : handleClose}
    >
      <ModalContent>
        <ModalHeader className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className={cn("text-lg font-semibold", isSuccess && "hidden")}>
              {isSuccess
                ? "Thank You!"
                : isMandatory
                  ? "Feedback Required"
                  : "Share Feedback"}
            </h2>
          </div>

          {/* Only show close button for non-mandatory feedback and not in success state */}
          {!isMandatory && !isSuccess && (
            <Button
              isIconOnly
              className="text-gray-500 hover:text-neutral-700"
              isDisabled={isSubmitting}
              variant="light"
              onPress={handleClose}
            >
              <X size={20} />
            </Button>
          )}
        </ModalHeader>

        <ModalBody className="px-6 pb-6">
          {/* Success State */}
          {isSuccess ? (
            <div className="space-y-3 text-center py-8">
              <motion.div
                className={cn("flex justify-center mb-8 rounded-full p-2")}
              >
                <motion.div
                  className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    isSuccess
                      ? "bg-primary-600 shadow-primary-500/30"
                      : "bg-rose-600 shadow-rose-500/30"
                  }`}
                >
                  {isSuccess ? (
                    <Check className="w-10 h-10 text-white stroke-[3]" />
                  ) : (
                    <X className="w-10 h-10 text-white stroke-[3]" />
                  )}
                </motion.div>
              </motion.div>
              <h3 className="text-xl font-semibold text-white">
                Feedback Submitted Successfully!
              </h3>
              <p className="text-neutral-600">
                Your download will start automatically...
              </p>
            </div>
          ) : (
            /* Normal Form State */
            <div className="space-y-6">
              {/* Rating Selection */}
              <div className="space-y-4">
                <div className="flex justify-center gap-3 mt-8 space-x-6">
                  {ratings.map((rating) => (
                    <Tooltip
                      key={rating.value}
                      showArrow
                      color="foreground"
                      content={rating.label}
                      placement="top"
                    >
                      <button
                        className={`relative p-2 rounded-full transition-all border duration-200 flex items-center justify-center text-xl ${
                          selectedRating === rating.value
                            ? "scale-125 saturate-150 border-primary-400"
                            : `saturate-0 backdrop-brightness-200 border-transparent ${rating.value === 1 ? " brightness-[3] invert saturate-0" : ""}`
                        } ${
                          isSubmitting
                            ? "opacity-50 cursor-not-allowed"
                            : "cursor-pointer"
                        }`}
                        disabled={isSubmitting}
                        onClick={() => setSelectedRating(rating.value)}
                      >
                        {rating.emoji}

                        {selectedRating === rating.value && (
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                            <div className="bg-neutral-100 text-black text-xs px-2 py-1 rounded-full whitespace-nowrap">
                              {rating.label}
                            </div>
                          </div>
                        )}
                      </button>
                    </Tooltip>
                  ))}
                </div>

                <div className="text-center">
                  <h2 className="text-2xl font-semibold mb-2">
                    How&apos;s the vibe? 🎬
                  </h2>
                  <p className="text-base text-neutral-500">
                    {isMandatory
                      ? "We'd love your feedback before you download! Help us improve your experience."
                      : "Your thoughts help us fine-tune the magic and craft an experience that feels made just for you."}
                  </p>
                </div>
              </div>

              {/* Comment Textarea */}
              <div>
                <Textarea
                  classNames={{
                    input: "text-sm",
                    inputWrapper:
                      "border-neutral-200 hover:border-neutral-300 focus-within:border-blue-500",
                  }}
                  isDisabled={isSubmitting}
                  maxRows={6}
                  minRows={4}
                  placeholder="Tell us what made it awesome....."
                  value={message}
                  variant="bordered"
                  onValueChange={setMessage}
                />
              </div>

              {/* Submit Button */}
              <Button
                className="w-full bg-primary-500 hover:bg-primary-600 text-black font-medium py-3"
                isDisabled={!selectedRating || !message || isSubmitting}
                isLoading={isSubmitting}
                onPress={handleSubmit}
              >
                {isSubmitting ? "Submitting..." : "Submit & Download"}
              </Button>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {/* Skip button - only for returning users */}
                {showSkipOption && (
                  <Button
                    className="flex-1"
                    isDisabled={isSubmitting}
                    variant="light"
                    onPress={handleSkip}
                  >
                    Skip & Download
                  </Button>
                )}

                {/* Cancel button - for first-time users (no download) */}
                {isMandatory && (
                  <Button
                    className="flex-1"
                    isDisabled={isSubmitting}
                    variant="light"
                    onPress={handleClose}
                  >
                    Cancel
                  </Button>
                )}

                {/* Close button - for returning users (no download) */}
                {!isMandatory && !showSkipOption && (
                  <Button
                    className="flex-1"
                    isDisabled={isSubmitting}
                    variant="light"
                    onPress={handleClose}
                  >
                    Close
                  </Button>
                )}
              </div>

              {/* Helper text */}
              {isMandatory && (
                <p className="text-xs text-center text-neutral-400">
                  Feedback is required for your first download
                </p>
              )}
            </div>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
