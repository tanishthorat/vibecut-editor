"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Card, CardBody, Button, Textarea, Spinner } from "@heroui/react";
import { useParams, useRouter } from "next/navigation";
import { useNextStep } from "nextstepjs";

import { colors } from "@/config/colors";
import { h5, b2 } from "@/components/primitives";
import { GenerateSceneIcon } from "@/components/icons";
import ProgressBar from "@/components/progressbar";
import MainLayout from "@/components/mainLayout";
import {
  storeProjectDataLocal,
  getProjectData,
  markScriptChanged,
} from "@/utils/projectStorage";
import { useProject } from "@/hooks/useProject";
import { cn } from "@/utils/cn";

export default function ScriptPage() {
  const {
    getProject,
    currentProject,
    isLoading: isProjectLoading,
    generatePoster,
    script,
    getScript,
    generateScript,
    clearScriptAssets,
    fetchProjectData,
    isWebTourActive,
  } = useProject();

  const [activeTab, setActiveTab] = useState<"prompt" | "script">("prompt");
  const [error, setError] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtractingText, setIsExtractingText] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const { startNextStep, setCurrentStep, currentStep } = useNextStep();
  const [text, setText] = useState<string>("");

  const params = useParams();
  const projectId = params?.project_id as string;
  const dropRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const dragCounter = useRef(0);

  const MAX_CHARS = 2000;
  const MIN_CHARS = 10;

  // Calculate isPromptChanged directly without useEffect
  const savedProject = getProjectData(projectId);
  const isPromptChanged = savedProject?.promptText !== text;

  // Fetch project and script on component mount with memoization
  useEffect(() => {
    const initializeData = async () => {
      if (!projectId) return;

      try {
        setIsInitialLoading(true);

        if (currentProject?.id !== projectId) {
          fetchProjectData(projectId);
        }
      } catch {
        setError("Failed to load project data");
        setIsInvalid(true);
      } finally {
        setIsInitialLoading(false);
      }
    };

    initializeData();
  }, [projectId, currentProject?.id]);

  useEffect(() => {
    if (isWebTourActive) {
      startNextStep("trailer-prompt-tour");
    }
  }, [isWebTourActive, startNextStep]);

  const handleGenerateClick = async () => {
    if (text.length < MIN_CHARS) {
      setError(`Please enter at least ${MIN_CHARS} characters`);
      setIsInvalid(true);
      setCurrentStep(currentStep - 1);
    } else if (text.length > MAX_CHARS) {
      setError(`Maximum ${MAX_CHARS} characters allowed`);
      setIsInvalid(true);
      setCurrentStep(currentStep - 1);
    } else {
      try {
        storeProjectDataLocal(projectId, {
          promptText: text,
          currentStep: 1,
          isPromptChanged: isPromptChanged,
        });

        // Only generate new script if prompt changed or no script exists
        if (isPromptChanged) {
          clearScriptAssets({ scriptId: script?.id });
          setError("");
          setIsInvalid(false);
          const generatedScript = await generateScript(projectId, text);

          markScriptChanged(projectId);
          if (generatedScript) {
            generatePoster(projectId);
            storeProjectDataLocal(projectId, {
              currentStep: 2,
              scriptData: generatedScript,
              isPromptChanged: isPromptChanged,
            });
            router.push(`/projects/${projectId}/script`);
          }
        } else {
          // If using existing script, just update the step
          storeProjectDataLocal(projectId, {
            currentStep: 2,
          });
          router.push(`/projects/${projectId}/script`);
        }
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
          setIsInvalid(true);
        }
      }
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter.current = 0;
      setIsDragging(false);

      const files = e.dataTransfer.files;

      if (files && files.length > 0) {
        const file = files[0];
        const allowedTypes = [
          "text/plain",
          "application/pdf",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        // Validate file type BEFORE setting loading state
        if (!allowedTypes.includes(file.type)) {
          setError("Please drop a .txt, .pdf, or .docx file");
          setIsInvalid(true);

          return;
        }

        // Validate file size BEFORE setting loading state
        if (file.size > 10 * 1024 * 1024) {
          setError("File too large (max 10MB)");
          setIsInvalid(true);

          return;
        }

        // Only set loading state AFTER validation passes
        setIsExtractingText(true);

        if (file.type === "text/plain" || file.name.endsWith(".txt")) {
          const reader = new FileReader();

          reader.onload = (event) => {
            if (event.target && event.target.result) {
              const fileContent = event.target.result as string;
              const truncatedContent = fileContent.slice(0, MAX_CHARS);

              setText(truncatedContent);
              setError("");
              setIsInvalid(false);
            } else {
              setError("Failed to read file content");
              setIsInvalid(true);
            }
            setIsExtractingText(false);
          };

          reader.onerror = () => {
            setError("Error reading file");
            setIsInvalid(true);
            setIsExtractingText(false);
          };

          reader.readAsText(file);
        } else {
          // PDF or DOCX: send to API
          try {
            setError("");
            setIsInvalid(false);

            const formData = new FormData();

            formData.append("file", file);

            const res = await fetch("/api/extract-text", {
              method: "POST",
              body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
              setError(data.error || "Failed to extract text");
              setIsInvalid(true);

              return;
            }

            const truncated = data.text.slice(0, MAX_CHARS);

            setText(truncated);

            if (data.text.length > MAX_CHARS) {
              setError(`Text was truncated to ${MAX_CHARS} characters`);
              setIsInvalid(true);
            } else {
              setError("");
              setIsInvalid(false);
            }
          } catch (error: any) {
            setError("Failed to extract text from file");
            setIsInvalid(true);
            throw new Error("Failed to extract text from file", {
              cause: error,
            });
          } finally {
            setIsExtractingText(false);
          }
        }

        return;
      }

      // Fallback: plain text drag
      const plainText = e.dataTransfer.getData("text/plain");

      if (plainText) {
        const truncatedText = plainText.slice(0, MAX_CHARS);

        setText(truncatedText);
        setError("");
        setIsInvalid(false);

        if (plainText.length > MAX_CHARS) {
          setError(`Text was truncated to ${MAX_CHARS} characters`);
          setIsInvalid(true);
        }
      }
    },
    [MAX_CHARS, setText],
  );

  const isLoading = isInitialLoading || isProjectLoading.script;

  const getButtonText = () => {
    if (isProjectLoading.script) {
      return isPromptChanged ? "Generating Script..." : "Loading...";
    }

    return isPromptChanged ? "Generate Script" : "Continue to Script";
  };

  return (
    <main className="bg-black text-white">
      <MainLayout>
        <div className="mx-auto pt-8">
          <h1
            className={h5({
              class: "text-center text-white mb-2 text-lg md:text-3xl",
            })}
          >
            Create a script from your script/Prompt
          </h1>
          <p
            className={b2({
              class: "text-center text-neutral-400 mb-8 text-sm md:text-base",
            })}
          >
            Enter your script or Drop your file to get started
          </p>
        </div>

        <ProgressBar isLoading={isLoading} />
        <div className="max-w-[1227px] mx-auto pt-8 h-full">
          <Card className="border-none bg-transparent shadow-none mt-8 h-full">
            <CardBody className="p-0 md:p-6 bg-transparent h-full">
              <div
                ref={dropRef}
                className={`flex flex-col p-4 md:p-[36px] items-start gap-[10px] self-stretch rounded-xl transition-all duration-200 h-full ${
                  isDragging
                    ? "border-2 border-dashed border-[#9EFF3E] relative"
                    : ""
                }`}
                style={{
                  background:
                    "linear-gradient(black, black) padding-box, linear-gradient(0deg, #9EFF3E -56.49%, rgba(158, 255, 62, 0.25) 156.85%) border-box",
                  border: isDragging ? "none" : "1px solid transparent",
                  boxShadow: "0px 4px 4px 0px rgba(158, 255, 62, 0.25)",
                }}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {isDragging && (
                  <div className="absolute inset-0 w-full bg-black/50 flex items-center justify-center rounded-xl z-10 pointer-events-none">
                    <p className="text-[#9EFF3E] text-xl">
                      Drop your text file here
                    </p>
                  </div>
                )}
                {/* extraction loading overlay */}
                {isExtractingText && (
                  <div className="absolute inset-0 w-full bg-black/70 flex flex-col items-center justify-center rounded-xl z-20 pointer-events-none">
                    <div className="flex flex-col items-center gap-3">
                      <Spinner color="primary" size="md" />
                      <p className="text-[#9EFF3E] text-lg font-medium">
                        Extracting text from file...
                      </p>
                    </div>
                    <p className="text-neutral-400 text-sm mt-2">
                      Please wait while we process your document
                    </p>
                  </div>
                )}
                <div
                  className="flex flex-col w-full h-auto relative"
                  id="trailer-prompt-step-1"
                >
                  <Textarea
                    isClearable
                    classNames={{
                      input: cn(
                        "text-[18px] leading-[28px] text-white placeholder-neutral-400 h-auto",
                        "!text-white",
                      ),
                      inputWrapper: "border-none",
                      base: "h-full resize-none",
                    }}
                    isDisabled={isLoading}
                    isInvalid={isInvalid}
                    maxRows={isInvalid ? 10 : 11}
                    minRows={isInvalid ? 1 : 5}
                    placeholder='Enter a prompt to generate scenes, e.g., "An astronaut exploring space" '
                    value={text}
                    variant="bordered"
                    onChange={(e) => {
                      setText(e.target.value);
                      if (e.target.value) {
                        setError("");
                        setIsInvalid(false);
                      }
                    }}
                    onClear={() => {
                      setText("");
                      setError("");
                      setIsInvalid(false);
                    }}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className={b2({ class: "text-neutral-400" })}>
                      {text?.length}/{MAX_CHARS} characters
                    </p>
                    {isInvalid && (
                      <p className={b2({ class: "text-red-500" })}>{error}</p>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex flex-col md:flex-row items-stretch justify-between w-full gap-4">
                  <div className="flex justify-center items-center gap-2">
                    <Button
                      className={`px-8 py-1.5 h-full rounded-[36px] text-base font-semibold bg-[#0A0A0A00] border-white ${
                        activeTab === "prompt"
                          ? "border border-primary-500 text-primary-500 backdrop-blur-[5.800000190734863px]"
                          : "text-white"
                      }`}
                      variant="bordered"
                      onPress={() => setActiveTab("prompt")}
                    >
                      Prompt
                    </Button>
                    <Button
                      className={`px-8 py-1.5 h-full rounded-[36px] text-base font-semibold bg-[#0A0A0A00] border-white ${
                        activeTab === "script"
                          ? "border border-primary-500 text-primary-500 backdrop-blur-[5.800000190734863px]"
                          : "text-white"
                      }`}
                      variant="bordered"
                      onPress={() => setActiveTab("script")}
                    >
                      Script
                    </Button>
                  </div>

                  <Button
                    className="text-black px-6 py-2 rounded-[36px] font-medium"
                    endContent={<GenerateSceneIcon className="text-black" />}
                    id="trailer-prompt-step-2"
                    isLoading={isProjectLoading.script}
                    style={{ backgroundColor: colors.primary[400] }}
                    onPress={handleGenerateClick}
                  >
                    {getButtonText()}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </MainLayout>
    </main>
  );
}
