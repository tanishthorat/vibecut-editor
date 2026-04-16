"use client";

import React, { useState } from "react";
import { Button, Tooltip } from "@heroui/react";
import { CopyIcon, CopyCheckIcon } from "lucide-react";

interface CopyButtonProps {
  textToCopy: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  tooltipText?: string;
  successTooltipText?: string;
  resetDelay?: number;
  variant?: "solid" | "flat" | "ghost" | "light" | "bordered" | "shadow";
  color?:
    | "default"
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "danger";
  isIconOnly?: boolean;
  onCopySuccess?: () => void;
  onCopyError?: (error: Error) => void;
}

export default function CopyButton({
  textToCopy,
  size = "sm",
  className = "",
  tooltipText = "Copy",
  successTooltipText = "Copied!",
  resetDelay = 3000,
  variant = "flat",
  color = "default",
  isIconOnly = true,
  onCopySuccess,
  onCopyError,
}: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setIsOpen(true);

      onCopySuccess?.();

      setTimeout(() => {
        setIsCopied(false);
        setIsOpen(false);
      }, resetDelay);
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error("Failed to copy text");
      console.error("Failed to copy text:", error);

      onCopyError?.(error);
    }
  };

  return (
    <Tooltip
      content={isCopied ? successTooltipText : tooltipText}
      isOpen={isCopied ? isOpen : undefined}
      onOpenChange={(open) => {
        if (!isCopied) {
          setIsOpen(open);
        }
      }}
    >
      <Button
        isIconOnly={isIconOnly}
        size={size}
        variant={variant}
        color={color}
        className={`transition-colors ${className}`}
        onPress={handleCopy}
      >
        {isCopied ? (
          <CopyCheckIcon className="text-primary-500 h-5 w-5" />
        ) : (
          <CopyIcon className="h-5 w-5" />
        )}
      </Button>
    </Tooltip>
  );
}
