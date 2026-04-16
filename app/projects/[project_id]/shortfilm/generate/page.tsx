"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Card,
  CardBody,
  Button,
  Textarea,
  Spinner,
  DropdownMenu,
  DropdownItem,
  DropdownTrigger,
  Dropdown,
  Tooltip,
} from "@heroui/react";
import { useParams, useRouter } from "next/navigation";
import { Clock } from "lucide-react";

import { GenerateSceneIcon } from "@/components/icons";
import ProgressBar from "@/components/progressbar";
import MainLayout from "@/components/mainLayout";
import { useProject } from "@/hooks/useProject";
import { getProjectData, storeProjectDataLocal } from "@/utils/projectStorage";
import { clearStoryboard } from "@/store/slices/projectSlice";
import { b2 } from "@/components/primitives";
import { cn } from "@/utils/cn";

export default function ShortFilmGenerate() {
  const {
    clearScriptAssets,
    generateStoryboard,
    generatePoster,
    fetchProjectData,
  } = useProject();
  const [text, setText] = useState<string>("");
  const [error, setError] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const [isExtractingText, setIsExtractingText] = useState(false);
  const MAX_CHARS = 2000;
  const [isDragging, setIsDragging] = useState(false);

  const { isLoading } = useProject();
  const params = useParams();
  const projectId = params?.project_id as string;
  const router = useRouter();
  const dragCounter = useRef(0);
  const dropRef = useRef<HTMLDivElement>(null);

  const [selectedDuration, setSelectedDuration] = useState<Set<string>>(
    new Set(["10m"]),
  );

  const handleGenerateClick = async () => {
    try {
      if (text.length < 10) {
        setError("Please enter at least 10 characters");
        setIsInvalid(true);

        return;
      } else if (text.length > MAX_CHARS) {
        setError(`Maximum ${MAX_CHARS} characters allowed`);
        setIsInvalid(true);
      } else {
        const savedData = getProjectData(projectId);

        const isPromptChanged = savedData?.promptText !== text;

        const durationString = Array.from(selectedDuration)[0] || "10m";

        if (isPromptChanged) {
          const numericDuration = parseInt(durationString.replace("m", ""));

          //reset error
          setError("");
          setIsInvalid(false);

          await generateStoryboard(numericDuration, projectId, text);
          generatePoster(projectId);
          clearScriptAssets({ scriptId: savedData?.scriptId });
          clearStoryboard();
          storeProjectDataLocal(projectId, {
            promptText: text,
            projectDuration: numericDuration,
            currentStep: 2,
          });
        }

        router.push(`/projects/${projectId}/shortfilm/storyboard`);
      }
    } catch (error) {
      const errorMessage =
        typeof error === "object" && error !== null && "message" in error
          ? (error as { message?: string }).message
          : undefined;

      setError(errorMessage || "An error occurred");
      setIsInvalid(true);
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

  useEffect(() => {
    const fetchData = async () => {
      await fetchProjectData(projectId);
    };

    fetchData();

    const savedProject = getProjectData(projectId);

    if (savedProject) {
      setText(savedProject.promptText || "");
    }
  }, [projectId]);

  return (
    <main className="bg-black text-white">
      <MainLayout>
        <div className="max-w-[1227px] mx-auto pt-8 h-full">
          <h1 className="text-center text-white mb-2 text-lg md:text-3xl">
            Create Movie from your script
          </h1>
          <p className="text-center text-neutral-400 mb-2 text-sm md:text-base">
            Enter your script and define the length to get started
          </p>

          <ProgressBar isFilm={true} />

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
                <div className="flex flex-col w-full h-auto relative">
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
                    isDisabled={isLoading.storyboard}
                    isInvalid={isInvalid}
                    minRows={8}
                    placeholder='Enter a prompt to generate scenes, e.g., "An astronaut exploring space" '
                    rows={8}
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
                </div>

                <div className="mt-2 flex flex-col md:flex-row items-stretch justify-between w-full gap-4">
                  <Dropdown isDisabled={isLoading.storyboard}>
                    <Tooltip
                      content="Select the duration of your short film"
                      placement="bottom"
                      showArrow={true}
                    >
                      <div>
                        <DropdownTrigger>
                          <Button
                            startContent={<Clock size={20} />}
                            variant="light"
                          >
                            {Array.from(selectedDuration)[0] || "10m"}
                          </Button>
                        </DropdownTrigger>
                      </div>
                    </Tooltip>
                    <DropdownMenu
                      disallowEmptySelection
                      aria-label="Single selection example"
                      selectedKeys={selectedDuration}
                      selectionMode="single"
                      variant="flat"
                      onSelectionChange={(key) => {
                        setSelectedDuration(
                          new Set(Array.from(key).map((k) => k.toString())),
                        );
                      }}
                    >
                      <DropdownItem key="5m">5m</DropdownItem>
                      <DropdownItem key="10m">10m</DropdownItem>
                      <DropdownItem key="15m">15m</DropdownItem>
                      <DropdownItem key="20m">20m</DropdownItem>
                      <DropdownItem key="25m">25m</DropdownItem>
                      <DropdownItem key="30m">30m</DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                  <div className="flex flex-row gap-2 items-center">
                    <div className="flex justify-between items-center">
                      {isInvalid ? (
                        <p className={b2({ class: "text-red-500" })}>{error}</p>
                      ) : (
                        <p className={b2({ class: "text-neutral-400" })}>
                          {text?.length}/{MAX_CHARS} characters
                        </p>
                      )}
                    </div>
                    <Button
                      className="text-black px-6 py-2 rounded-[36px] font-medium"
                      endContent={<GenerateSceneIcon className="text-black" />}
                      isDisabled={!text.trim() || text.length < 10}
                      isLoading={isLoading.storyboard}
                      style={{ backgroundColor: "#9EFF3E" }}
                      onPress={handleGenerateClick}
                    >
                      {isLoading.storyboard
                        ? "Generating..."
                        : "Generate Storyboard"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </MainLayout>
    </main>
  );
}
