import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Switch } from "@heroui/react";

import { cn } from "@/utils/cn";

interface AccordionProps {
  title: string;
  isEnabled: boolean;
  onToggle?: (enabled: boolean) => void;
  children: React.ReactNode;
  defaultOpen?: boolean;
  startIcon?: React.ReactNode;
  showSwitch?: boolean;
}

export const AccordionSection: React.FC<AccordionProps> = ({
  title,
  isEnabled,
  onToggle,
  children,
  startIcon,
  defaultOpen = false,
  showSwitch = true,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-neutral-900/50 rounded-xl ">
      <button
        className="flex w-full items-center justify-between p-3 rounded-xl cursor-pointer hover:bg-neutral-800/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full flex items-center justify-center mr-2">
            <div className="">{startIcon}</div>
          </div>
          <span className="text-white text-sm font-medium">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {showSwitch && (
            <Switch
              classNames={{
                wrapper: "bg-neutral-700 group-data-[selected=true]:bg-white",
                thumb: "bg-white group-data-[selected=true]:bg-neutral-900",
              }}
              isSelected={isEnabled}
              size="sm"
              onClick={(e) => e.stopPropagation()}
              onValueChange={onToggle}
            />
          )}
          {
            <ChevronDown
              className={cn(
                `w-4 h-4 text-gray-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`,
                isEnabled ? "" : "opacity-0",
              )}
            />
          }
        </div>
      </button>

      {isOpen && isEnabled && (
        <div className="px-3 pb-3 space-y-3">{children}</div>
      )}
    </div>
  );
};
