import { useState, useCallback } from "react";
import { Item } from "@/types/remotionType";

export const useTimelineContextMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleContextMenu = useCallback((item: Item, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const x = e.clientX;
    const y = e.clientY;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const menuWidth = 140;
    const menuHeight = 80;

    // Adjust position to keep menu within viewport
    const finalX = x + menuWidth > viewportWidth ? x - menuWidth : x;
    const finalY = y + menuHeight > viewportHeight ? y - menuHeight : y;

    setPosition({ x: finalX, y: finalY });
    setSelectedItem(item);
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSelectedItem(null);
  }, []);

  return {
    isOpen,
    selectedItem,
    position,
    handleContextMenu,
    handleClose,
  };
};
