import { Tooltip } from "@heroui/tooltip";
import { CircleHelp } from "lucide-react";
import { ReactNode } from "react";

import { cn } from "@/utils/cn";

export default function FaqIconBtn({
  content,
  color = "primary",
  className,
  size = 16,
}: {
  content: string | ReactNode;
  color?: any;
  className?: string;
  size?: number;
}) {
  return (
    <Tooltip
      showArrow
      className={cn("capitalize text-black", className)}
      color={color}
      content={content}
    >
      <CircleHelp size={size} />
    </Tooltip>
  );
}
