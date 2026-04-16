import React from "react";

interface ErrorTooltipProps {
  message: string;
}

/**
 * ErrorTooltip - A tooltip-style error message component
 * Displays error messages in a tooltip format with an arrow pointing to the input
 * Only renders when there's an error message
 */
export const ErrorTooltip: React.FC<ErrorTooltipProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div className="absolute right-0 top-full mt-1 z-10 bg-rose-600 text-white text-xs rounded px-2 py-1 shadow-lg transform transition-opacity duration-200">
      {message}
      <div className="absolute -top-1 right-4 w-2 h-2 bg-rose-600 rotate-45" />
    </div>
  );
};

export default ErrorTooltip;
