import React, { createContext, useContext, useState, ReactNode } from "react";

interface DragData {
  type: "video" | "audio" | "image" | "text";
  src?: string;
  title?: string;
  duration?: number;
  data?: any;
}

interface DragContextType {
  dragData: DragData | null;
  isDragging: boolean;
  setDragData: (data: DragData | null) => void;
  setIsDragging: (dragging: boolean) => void;
}

const DragContext = createContext<DragContextType | undefined>(undefined);

export const DragProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [dragData, setDragData] = useState<DragData | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <DragContext.Provider
      value={{ dragData, isDragging, setDragData, setIsDragging }}
    >
      {children}
    </DragContext.Provider>
  );
};

export const useDrag = () => {
  const context = useContext(DragContext);
  if (!context) {
    throw new Error("useDrag must be used within a DragProvider");
  }
  return context;
};
