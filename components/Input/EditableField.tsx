import {
  Button,
  Input,
  Tooltip,
  Card,
  CardBody,
  Textarea,
} from "@heroui/react";
import React, { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";
import { useNextStep } from "nextstepjs";

import { b2 } from "../primitives";

import { useProject } from "@/hooks/useProject";

interface EditableFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  isTextarea?: boolean;
  onSave: (value: string) => void;
  // Validation props
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customValidator?: (value: string) => string | null;
  editButtonId?: string;
  containerId?: string;
  shouldStartTour?: boolean;
  selectedSceneHasChanges?: boolean;
}

export default function EditableField({
  label,
  value,
  placeholder,
  disabled = false,
  className = "",
  isTextarea = false,
  onSave,
  required = true,
  minLength,
  maxLength,
  pattern,
  customValidator,
  editButtonId,
  containerId,
  shouldStartTour = false,
  selectedSceneHasChanges,
}: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [originalValue, setOriginalValue] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const { currentProjectData } = useProject();
  const {
    currentStep,
    currentTour,
    setCurrentStep,
    startNextStep,
    closeNextStep,
  } = useNextStep();
  const characterStep = currentProjectData?.steps.find(
    (step) => step.id === "character",
  );
  const isCharacterGenCompletedOrInProgress =
    characterStep?.status === "completed" ||
    characterStep?.status === "in_progress";
  const { EditScript } = useProject();

  useEffect(() => {
    setEditValue(value);
    setError(null);
  }, [value]);

  const validateInput = (inputValue: string): string | null => {
    const trimmedValue = inputValue.trim();

    if (required && !trimmedValue) {
      return `${label} is required`;
    }

    if (!trimmedValue && !required) {
      return null;
    }

    // Min length validation
    if (minLength && trimmedValue.length < minLength) {
      return `${label} must be at least ${minLength} characters long`;
    }

    // Max length validation
    if (maxLength && trimmedValue.length > maxLength) {
      return `${label} must be no more than ${maxLength} characters long`;
    }

    // Pattern validation
    if (pattern && !pattern.test(trimmedValue)) {
      return `${label} format is invalid`;
    }

    // Custom validation
    if (customValidator) {
      return customValidator(trimmedValue);
    }

    return null;
  };

  const handleEditStart = () => {
    EditScript(true);
    setIsEditing(true);
    setOriginalValue(value);
    setEditValue(value);
    setError(null);
    if (shouldStartTour && currentTour === "trailer-script-tour") {
      startNextStep("trailer-script-edit-tour");
    }
  };

  const handleEditSave = async () => {
    setIsValidating(true);
    const validationError = validateInput(editValue);

    if (validationError) {
      setError(validationError);
      setIsValidating(false);

      return;
    }

    try {
      onSave(editValue.trim());
      setIsEditing(false);
      setError(null);
      if (shouldStartTour && currentTour === "trailer-script-edit-tour") {
        setCurrentStep(currentStep + 1);
      }
    } catch (error) {
      setError("Failed to save changes");
    } finally {
      EditScript(false);
      setIsValidating(false);
    }
  };

  const handleEditCancel = () => {
    setEditValue(originalValue);
    setError(null);
    setIsEditing(false);
    EditScript(false);
  };

  const handleInputChange = (inputValue: string) => {
    setEditValue(inputValue);

    // Clear error when user starts typing if there was a validation error
    if (error) {
      setError(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (isTextarea && e.ctrlKey) {
        handleEditSave();
      } else if (!isTextarea) {
        handleEditSave();
      }
    } else if (e.key === "Escape") {
      handleEditCancel();
    }
  };

  return (
    <div
      className={`w-full p-2 flex flex-col gap-2 ${className}`}
      id={containerId}
    >
      {/* Header with label and action buttons */}
      <div className="flex flex-row justify-between w-full">
        <p className={b2({ class: "text-white font-semibold" })}>
          {label} {required && <span className="text-red-500">*</span>}
        </p>
        {isEditing ? (
          <div className="flex gap-2">
            <Tooltip content="Save changes">
              <Button
                isIconOnly
                className="bg-transparent text-white hover:bg-white hover:text-black disabled:opacity-50"
                isDisabled={disabled || isValidating}
                isLoading={isValidating}
                size="sm"
                onPress={handleEditSave}
              >
                {!isValidating && (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M5 13l4 4L19 7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                )}
              </Button>
            </Tooltip>
            <Tooltip content="Cancel">
              <Button
                isIconOnly
                className="bg-transparent text-white hover:bg-white/10"
                disabled={disabled || isValidating}
                size="sm"
                onPress={handleEditCancel}
              >
                <FiX size={16} />
              </Button>
            </Tooltip>
          </div>
        ) : null}
      </div>

      {/* Input/Display Section */}
      {isEditing ? (
        <div className="flex flex-col gap-2">
          {isTextarea ? (
            <Textarea
              classNames={{
                base: "max-w-full",
                inputWrapper: `bg-black border-[#393939] rounded-xl px-6 py-4 text-base ${
                  error ? "border-red-500 border-2" : ""
                }`,
                input: "text-white text-base",
              }}
              disabled={disabled || isValidating}
              minRows={3}
              placeholder={placeholder}
              value={editValue}
              variant="bordered"
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              // autoFocus
            />
          ) : (
            <Input
              classNames={{
                base: "max-w-full",
                inputWrapper: `bg-black border-[#393939] rounded-xl h-full px-6 py-4 text-base ${
                  error ? "border-red-500 border-2" : ""
                }`,
                input: "text-white text-base",
              }}
              disabled={disabled || isValidating}
              placeholder={placeholder}
              value={editValue}
              variant="bordered"
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              // autoFocus
            />
          )}

          {/* Error Message */}
          {error && (
            <div className="px-2">
              <p className="text-red-500 text-sm flex items-center gap-2">
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    clipRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    fillRule="evenodd"
                  />
                </svg>
                {error}
              </p>
            </div>
          )}

          {/* Character count for text inputs with max length */}
          {maxLength && editValue.length > 0 && (
            <div className="px-2">
              <p
                className={`text-xs ${
                  editValue.length > maxLength
                    ? "text-red-500"
                    : "text-gray-400"
                }`}
              >
                {editValue.length}/{maxLength} characters
              </p>
            </div>
          )}
        </div>
      ) : (
        <Card className="rounded-xl">
          <CardBody className="px-6 py-4 flex flex-row items-center justify-between">
            <p className={b2({ class: "text-white" })}>
              {value || (
                <span className="text-gray-500 italic">
                  {placeholder || "No value set"}
                </span>
              )}
            </p>
            {!isCharacterGenCompletedOrInProgress && (
              <Tooltip content={`Edit ${label.toLowerCase()}`}>
                <Button
                  isIconOnly
                  className="bg-transparent text-white hover:bg-white/10"
                  disabled={disabled}
                  id={editButtonId}
                  size="sm"
                  onPress={handleEditStart}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </Button>
              </Tooltip>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
