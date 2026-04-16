"use client";

import { FiPlus, FiClock, FiX } from "react-icons/fi";
import { RiClapperboardAiFill } from "react-icons/ri";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CircularProgress,
  Image,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  useDisclosure,
  addToast,
  Skeleton,
  Chip,
} from "@heroui/react";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { FilmIcon } from "lucide-react";
import { useNextStep } from "nextstepjs";

import { b1, b2, h7 } from "@/components/primitives";
import ErrorTooltip from "@/components/ErrorTooltip";
import Project, { ProjectType } from "@/models/project";
import MaintenancePopup from "@/components/MaintenancePopup";
import { getProjectData } from "@/utils/projectStorage";
import { useProject } from "@/hooks/useProject";
import { useSearch } from "@/contexts/SearchContext";
import { cn } from "@/utils/cn";
import { useAppDispatch } from "@/store";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const {
    createProject,
    projects,
    listProjects,
    isLoading,
    posterGenerationStatus,
    isMaintenanceMode,
  } = useProject();
  const { searchQuery } = useSearch();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [startWith, setStartWith] = useState<"Prompt" | "Script">("Prompt");
  const [projectName, setProjectName] = useState("");
  const [projectNameError, setProjectNameError] = useState("");
  const [startWithError, setStartWithError] = useState(false);
  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const [projectType, setProjectType] = useState<ProjectType>("TRAILER");
  const dispatch = useAppDispatch();
  const router = useRouter();
  const {
    startNextStep,
    setCurrentStep,
    currentStep,
    isNextStepVisible,
    closeNextStep,
    currentTour,
  } = useNextStep();
  const { user } = useAuth();

  useEffect(() => {
    if (!projects) {
      listProjects();
    }
  }, [listProjects, projects]);

  // Filter projects based on search query
  const filteredProjects = useMemo(() => {
    if (!projects) return [];

    let projectsToFilter = projects;

    projectsToFilter = [...projects].sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);

      if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) {
        return 0;
      }

      return dateB.getTime() - dateA.getTime();
    });

    if (!searchQuery.trim()) {
      return projectsToFilter;
    }
    const query = searchQuery.toLowerCase().trim();

    return projects
      .filter((project) => {
        const projectName = project.name.toLowerCase();

        // Check for exact match first
        if (projectName === query) return true;

        // Check if query is a complete word in the project name
        const words = projectName.split(/\s+/);

        if (words.includes(query)) return true;

        // Check if project name starts with the query
        if (projectName.startsWith(query)) return true;

        // Check if any word in project name starts with the query
        return words.some((word) => word.startsWith(query));
      })
      .reverse();
  }, [projects, searchQuery]);

  const getRelativeTime = (dateString: string) => {
    try {
      const date = new Date(dateString);

      if (isNaN(date.getTime())) {
        return "Invalid date";
      }

      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const userDate = new Date(
        date.toLocaleString("en-US", { timeZone: userTimeZone }),
      );

      const result = formatDistanceToNow(userDate, {
        addSuffix: true,
        includeSeconds: false,
      });

      return result;
    } catch {
      return "Invalid date";
    }
  };

  const handleSubmit = async () => {
    setProjectNameError("");
    setStartWithError(false);

    if (!projectName.trim()) {
      setProjectNameError("Please enter a project name");
      setCurrentStep(currentStep - 1);

      return;
    }

    if (projectName.trim().length < 3) {
      setProjectNameError("Project name must be at least 3 characters");
      setCurrentStep(currentStep - 1);

      return;
    }

    if (projectName.trim().length > 100) {
      setProjectNameError("Project name must be no more than 100 characters");
      setCurrentStep(currentStep - 1);

      return;
    }

    if (!startWith) {
      setStartWithError(true);
      setCurrentStep(currentStep - 1);

      return;
    }

    try {
      setIsLoadingProject(true);

      const project = await createProject({
        name: projectName.trim(),
        projectType: projectType,
      });
      const projectId = project?.id;

      if (!projectId) {
        addToast({
          description: "Failed to create project",
          color: "warning",
        });
        throw new Error("Failed to create project");
      }
      if (projectType === "TRAILER") {
        router.push(`/projects/${projectId}/generate`);
      } else {
        router.push(`/projects/${projectId}/shortfilm/generate`);
      }
    } catch (error) {
      if (error instanceof Error) {
        addToast({
          description: error.message,
          color: "warning",
        });
      }
    } finally {
      setProjectName("");
      setProjectNameError("");
      setStartWithError(false);
      onClose();
      setIsLoadingProject(false);
      closeNextStep(); // close tour
    }

    onClose();
  };

  const getPosterUrl = (project: Project) => {
    // First check if project has poster_url from API/context
    if (
      project.poster_url &&
      project.poster_url !== "generating" &&
      project.poster_url !== "failed"
    ) {
      return project.poster_url;
    }

    // Fallback: check localStorage directly
    const localData = getProjectData(project.id);

    if (
      localData &&
      localData.projectPoster &&
      localData.projectPoster !== "generating" &&
      localData.projectPoster !== "failed"
    ) {
      return localData.projectPoster;
    }

    // Return null if no valid poster URL found
    return "";
  };

  const isPosterGenerating = (project: Project) => {
    return posterGenerationStatus[project.id] === "generating";
  };

  return (
    <div className="w-full h-full relative">
      {/* Maintenance Popup */}
      <MaintenancePopup isMaintenanceMode={isMaintenanceMode} />
      {/* <OnboardingBackground> */}
      {/* <StarryBackground starsCount={300} speed={10}> */}
      <div className="px-12 py-8 w-full h-full flex flex-col">
        <div className="mx-auto w-full flex flex-col h-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold">Your Projects</h2>
              <p className="text-white-400 text-sm mt-1">
                Create, manage and export your video projects
              </p>
            </div>
            <Button
              className="bg-[#9EFF3E] text-black rounded-[36px]"
              isDisabled={isMaintenanceMode}
              startContent={<FiPlus size={24} />}
              onPress={onOpen}
            >
              <span
                className={b2({
                  class: "text-black font-semibold",
                })}
              >
                New Project
              </span>
            </Button>
          </div>

          <div className="flex-grow min-h-[500px] relative">
            {isLoading.projects && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="flex flex-col items-center gap-4">
                  <CircularProgress
                    aria-label="Loading projects"
                    classNames={{
                      indicator: "stroke-primary-500",
                      track: "stroke-white/20",
                    }}
                    color="primary"
                    size="lg"
                  />
                  <p className="text-white/70 text-sm font-medium">
                    Loading your projects...
                  </p>
                </div>
              </div>
            )}

            {/* Search Results Info */}
            {searchQuery.trim() && (
              <div className="mb-4 px-1">
                <p className="text-white/70 text-sm">
                  {filteredProjects.length === 0
                    ? "No projects found matching your search."
                    : `Found ${filteredProjects.length} project${filteredProjects.length === 1 ? "" : "s"} matching "${searchQuery}"`}
                </p>
              </div>
            )}

            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9 pb-16 px-1 pt-8 relative z-10 overflow-y-auto custom-scrollbar"
              id="scrollable-viewport-dashboard"
              style={{
                maxHeight: "calc(100vh - 200px)",
              }}
            >
              <Card
                className="aspect-square max-h-96 w-full  bg-black bg-opacity-75 rounded-xl border border-primary-500 border-opacity-75 border-dashed cursor-pointer transition-all duration-300 hover:border-solid hover:border-opacity-100 hover:bg-black/90 hover:translate-y-[-8px] hover:shadow-lg hover:shadow-primary-500/30"
                id="step1"
                isDisabled={isMaintenanceMode}
                isPressable={!isMaintenanceMode}
                onPress={() => {
                  onOpen();
                  currentTour && setCurrentStep(currentStep + 1);
                }}
              >
                <CardBody className="flex w-full items-center h-full justify-center gap-2">
                  <FiPlus
                    className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90"
                    size={24}
                  />
                  <span
                    className={b1({
                      class:
                        "transition-colors duration-300 group-hover:text-primary-400",
                    })}
                  >
                    New Project
                  </span>
                </CardBody>
              </Card>

              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  aria-label={`View ${project.name} project details`}
                  className="w-full text-left"
                  onClick={() => {
                    router.push(`/projects/${project.id}/details`);
                  }}
                >
                  <Card
                    key={project.id}
                    className="aspect-square max-h-96 w-full p-0 rounded-xl overflow-visible shadow-lg cursor-pointer transition-all duration-300 group hover:translate-y-[-8px]"
                  >
                    <div className="relative w-full h-full rounded-xl overflow-hidden ring-primary-500 group-hover:ring-2 transition-all duration-300 shadow-md group-hover:shadow-xl group-hover:shadow-primary-500/20">
                      {isPosterGenerating(project) ? (
                        <div className="absolute inset-0 bg-neutral-950 flex flex-col gap-4 items-center justify-center">
                          <Skeleton className="w-full h-full rounded-sm" />
                          <div className="absolute text-center space-y-1">
                            <p className="text-white text-sm font-medium">
                              Generating Poster...
                            </p>
                            <p className="text-white/60 text-xs">
                              This may take a few minutes
                            </p>
                          </div>
                        </div>
                      ) : getPosterUrl(project) ? (
                        <Image
                          removeWrapper
                          alt="Project image"
                          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.05]"
                          radius="none"
                          src={getPosterUrl(project)}
                        />
                      ) : (
                        <div className="absolute inset-0 bg-neutral-950 flex items-center justify-center">
                          <div className="text-center space-y-2">
                            <div className="w-16 h-16 mx-auto bg-neutral-900 rounded-lg flex items-center justify-center">
                              <svg
                                className="w-8 h-8 text-neutral-400"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  clipRule="evenodd"
                                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                  fillRule="evenodd"
                                />
                              </svg>
                            </div>
                            <p className="text-white/60 text-xs">
                              No poster available
                            </p>
                          </div>
                        </div>
                      )}
                      <CardFooter className="absolute z-10 inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.75)] to-transparent rounded-xl flex items-end px-4 py-2">
                        <div className="w-full flex flex-row justify-between">
                          <div className="flex flex-col">
                            <h3 className="font-semibold text-lg text-white text-shadow-sm drop-shadow-md group-hover:text-primary-100 transition-colors duration-300">
                              {project.name}
                            </h3>
                            <div className="flex items-center space-x-1">
                              <FiClock
                                className="text-primary-500 transition-transform duration-300 group-hover:scale-110"
                                size={12}
                              />
                              <p className="text-xs text-gray-200">
                                {getRelativeTime(project.created_at)}
                              </p>
                            </div>
                          </div>
                          <Chip
                            className="bg-primary-500/20 text-xs font-medium text-primary-300 border border-primary-500/30 backdrop-blur-sm"
                            color="primary"
                          >
                            {project.project_type === "TRAILER"
                              ? "Trailer"
                              : "Short Film"}
                          </Chip>
                        </div>
                      </CardFooter>
                    </div>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* </OnboardingBackground> */}
      {/* </StarryBackground> */}

      <Modal
        hideCloseButton
        className="bg-transparent"
        isDismissable={currentTour ? false : true}
        isOpen={isOpen}
        size="md"
        onClose={() => {
          setProjectName("");
          setProjectNameError("");
          setStartWithError(false);
          onClose();
        }}
      >
        <ModalContent className="bg-[#141414] rounded-xl p-4">
          <ModalHeader className="flex justify-between items-center">
            <h2 className={h7({ class: "font-semibold text-white" })}>
              Create New Project
            </h2>
            <Button
              isIconOnly
              className="bg-transparent text-gray-400 hover:text-white"
              variant="light"
              onPress={() => {
                setProjectName("");
                setProjectNameError("");
                setStartWithError(false);
                onClose();
              }}
            >
              <FiX size={24} />
            </Button>
          </ModalHeader>
          <ModalBody className="gap-1">
            <div className="mb-4">
              <h3 className="text-white font-semibold mb-1">Project Name</h3>
              <div className="relative" id="step2">
                <Input
                  classNames={{
                    base: "max-w-full",
                    inputWrapper: "bg-black border-[#393939] rounded-lg h-14",
                    input: "text-white text-base",
                  }}
                  isInvalid={Boolean(projectNameError)}
                  placeholder="My life story"
                  variant="bordered"
                  onChange={(e) => {
                    setProjectName(e.target.value);
                    if (projectName && e.target.value) {
                      setProjectNameError("");
                    }
                  }}
                />
                <ErrorTooltip message={projectNameError} />
              </div>
            </div>

            <div className="mb-4">
              <h3 className="text-white font-semibold mb-1">Content Type</h3>
              <div className="flex w-full">
                <div className="flex w-full items-center gap-4">
                  <Button
                    className={cn(
                      "w-full rounded-3xl text-white",
                      projectType === "TRAILER" &&
                        "text-primary-400 border border-primary-500",
                    )}
                    size="lg"
                    startContent={<RiClapperboardAiFill size={24} />}
                    variant="ghost"
                    onPress={() => setProjectType("TRAILER")}
                  >
                    Trailer
                  </Button>
                  <Button
                    className={cn(
                      "w-full rounded-3xl  text-white",
                      projectType === "SHORTFILM" &&
                        "text-primary-400 border border-primary-500",
                    )}
                    size="lg"
                    startContent={<FilmIcon size={24} />}
                    // startContent={<Image src="/images/film-reel.png" alt="Short Film" width={24} height={24} />}
                    variant="ghost"
                    onPress={() => setProjectType("SHORTFILM")}
                  >
                    Short Film
                  </Button>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="text-white font-semibold mb-1">Start with</h3>
              <div className="flex flex-col gap-2">
                <div className="flex gap-5">
                  <Button
                    className={`w-full rounded-3xl text-lg font-semibold bg-[#1A1A1A80] bg-opacity-50 backdrop-blur-[5.800000190734863px] ${startWith == "Prompt" ? "border border-primary-500 text-primary-500 border-opacity-75" : "text-white"}`}
                    size="lg"
                    variant="bordered"
                    onPress={() => {
                      setStartWith("Prompt");
                      setStartWithError(false);
                    }}
                  >
                    Prompt
                  </Button>
                  <Button
                    className={`w-full rounded-3xl text-lg font-semibold bg-[#1A1A1A80] bg-opacity-50 backdrop-blur-[5.800000190734863px] ${startWith == "Script" ? "border border-primary-500 text-primary-500 border-opacity-75" : "text-white"}`}
                    size="lg"
                    variant="bordered"
                    onPress={() => {
                      setStartWith("Script");
                      setStartWithError(false);
                    }}
                  >
                    Script
                  </Button>
                </div>
                {startWithError && (
                  <p className="text-red-500 text-sm mt-1">
                    Please select a start point
                  </p>
                )}
              </div>
            </div>
          </ModalBody>
          <ModalFooter className="px-8 pb-6 flex justify-center">
            <Button
              className="bg-[#9EFF3E] h-[42px] text-black font-semibold w-full py-6 rounded-full"
              id="step3"
              isLoading={isLoadingProject}
              onPress={handleSubmit}
            >
              {isLoadingProject ? "Creating..." : "Create Project"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
