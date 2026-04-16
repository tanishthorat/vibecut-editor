import React, { useEffect, useRef } from "react";
import { Trash2, Copy } from "lucide-react";
import { Item } from "@/types/remotionType";

interface TimelineContextMenuProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item | null;
  onDelete: (item: Item) => void;
  onDuplicate: (item: Item) => void;
  position: { x: number; y: number };
  children: React.ReactNode;
}

export const TimelineContextMenu: React.FC<TimelineContextMenuProps> = ({
  isOpen,
  onOpenChange,
  item,
  onDelete,
  onDuplicate,
  position,
  children,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("contextmenu", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("contextmenu", handleClickOutside);
    };
  }, [isOpen, onOpenChange]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onOpenChange]);

  const handleDelete = () => {
    if (item) {
      onDelete(item);
      onOpenChange(false);
    }
  };

  const handleDuplicate = () => {
    if (item) {
      onDuplicate(item);
      onOpenChange(false);
    }
  };

  return (
    <div className="relative">
      {children}
      {isOpen && item && (
        <div
          ref={menuRef}
          className="fixed bg-white dark:bg-neutral-950 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[140px] z-[9999]"
          style={{
            left: position.x,
            top: position.y,
          }}
        >
          <button
            onClick={handleDuplicate}
            className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-900 flex items-center gap-2 transition-colors"
          >
            <Copy size={16} />
            Duplicate
          </button>
          <button
            onClick={handleDelete}
            className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
};
