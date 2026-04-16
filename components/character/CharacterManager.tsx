"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */

import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Image,
  Tooltip,
  Input,
  Textarea,
  ModalFooter,
  ModalBody,
  ModalHeader,
  ModalContent,
  Modal,
  useDisclosure,
  addToast,
  Skeleton,
  Chip,
} from "@heroui/react";
import { FiX } from "react-icons/fi";
import { CloudUpload, Image as LucideImage } from "lucide-react";
import {
  HiArrowLeft,
  HiArrowRight,
  HiExclamationCircle,
} from "react-icons/hi2";
import Cookies from "js-cookie";
import axios from "axios";
import { Spinner } from "@heroui/spinner";
import { useDispatch, useSelector } from "react-redux";
import { useNextStep } from "nextstepjs";

import ProjectNotFound from "../error/ProjectNotFound";

import MainLayout from "@/components/mainLayout";
import { b1, b2, h5, h7 } from "@/components/primitives";
import ProgressBar from "@/components/progressbar";
import { GenerateSceneIcon } from "@/components/icons";
import { colors } from "@/config/colors";
import Character from "@/models/character";
import { config } from "@/config";
import { useProject } from "@/hooks/useProject";
import { ProjectType } from "@/models/project";
import {
  storeProjectDataLocal,
  markCharacterDescriptionChanged,
  clearCharacterDescriptionChange,
  isCharacterDescriptionChanged,
} from "@/utils/projectStorage";
import {
  setQueuedCharacterIds,
  removeFromCharacterQueue,
  clearCharacterQueue,
} from "@/store/slices/projectSlice";
import { cn } from "@/utils/cn";

interface CharacterManagerProps {
  projectId: string;
  contentType: ProjectType;
  onBack: () => void;
  onContinue: () => void;
}

const CharacterCardSkeleton = () => (
  <Card className="w-full p-2 bg-transparent">
    <CardBody className="w-full h-full flex flex-row gap-4">
      <Skeleton className="flex-shrink-0 w-16 h-16 rounded-full" />
      <div className="flex flex-col flex-1 gap-2">
        <Skeleton className="h-4 w-3/4 rounded-lg" />
        <Skeleton className="h-3 w-1/2 rounded-lg" />
      </div>
    </CardBody>
  </Card>
);

const CharacterDetailsSkeleton = () => (
  <div className="w-full flex flex-col md:flex-row gap-4">
    <Skeleton className="w-full h-[337px] rounded-3xl" />
    <div className="flex flex-col w-full md:w-3/4 gap-6">
      <div className="w-full flex flex-col gap-4">
        <Skeleton className="h-4 w-1/3 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
      <div className="w-full flex flex-col gap-4">
        <Skeleton className="h-4 w-1/3 rounded-lg" />
        <Skeleton className="h-[107px] w-full rounded-xl" />
      </div>
    </div>
  </div>
);

export default function CharacterGeneration({
  projectId,
  contentType,
  onBack,
  onContinue,
}: CharacterManagerProps) {
  // Add proper initial loading state
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const {
    currentProject,
    characters,
    charactersFromStoryboard,
    script,
    storyboard,
    isLoading,
    generateCharacterImage,
    uploadCharacterImage,
    updateCharacter,
    errors: { characters: characterErrors },
    fetchProjectData,
    generateCharacterImageForFilm,
    currentProjectData,
    recalculateProjectSteps,
    isWebTourActive,
  } = useProject();
  const dispatch = useDispatch();

  const { isOpen, onClose } = useDisclosure();
  const [newCharacterLoading, setNewCharacterLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [loadingDesc, setLoadingDesc] = useState(false);
  const [sizeLimitWarning, setSizeLimitWarning] = useState(false);
  const { startNextStep, setCurrentStep, currentStep } = useNextStep();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    description: "",
  });

  const [editingField, setEditingField] = useState<
    "name" | "description" | null
  >(null);

  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
  });

  const [editErrors, setEditErrors] = useState({
    name: "",
    description: "",
  });

  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null,
  );
  const [localCharacters, setLocalCharacters] = useState<Character[]>([]);

  // Get queued character IDs from Redux store
  const queuedCharacterIds = useSelector(
    (state: any) => state.project.queuedCharacterIds,
  );
  const hasInitialSelection = useRef(false);
  const isInitialLoading =
    !hasInitialized || isLoading.script || isLoading.projects || isFetching;

  const checkAndShowImageOptions = (characters: Character[]) => {
    if (!characters || characters.length === 0) {
      return;
    }

    const needsImageGeneration = characters.some(
      (char: Character) => !char.image_url || char.image_url === "",
    );

    if (
      needsImageGeneration &&
      !isGenerating &&
      !regenerating &&
      !isLoading.characters
    ) {
      currentProject?.project_type === "TRAILER" && setShowImageOptions(true);
    }
  };

  useEffect(() => {
    const hasRequiredData =
      currentProject?.project_type === "SHORTFILM" ? storyboard : script;
    const fetchData = async () => {
      if (projectId !== currentProject?.id && !hasRequiredData) {
        try {
          setIsFetching(true);
          const { project, script, shortfilm } =
            await fetchProjectData(projectId);

          const characters =
            project.project_type === "SHORTFILM"
              ? shortfilm?.characters
              : script?.characters;

          setLocalCharacters(characters || []);

          if (characters && characters.length > 0) {
            checkAndShowImageOptions(characters);

            if (!selectedCharacter && !hasInitialSelection.current) {
              setSelectedCharacter(characters[0]);
              hasInitialSelection.current = true;
            }
          }
        } catch {
        } finally {
          setIsFetching(false);
          setHasInitialized(true);
        }
      } else {
        const characters =
          currentProject?.project_type === "SHORTFILM"
            ? storyboard?.characters
            : script?.characters;

        checkAndShowImageOptions(characters || []);

        if (
          !selectedCharacter &&
          !hasInitialSelection.current &&
          characters &&
          characters.length > 0
        ) {
          setSelectedCharacter(characters[0]);
          hasInitialSelection.current = true;
        }
        setHasInitialized(true);
        setIsFetching(false);
      }
    };

    fetchData();
    recalculateProjectSteps();
  }, [projectId, script, storyboard, fetchProjectData]);

  useEffect(() => {
    if (isWebTourActive && contentType === "TRAILER") {
      startNextStep("trailer-character-tour");
    }
  }, [isWebTourActive, contentType]);

  // UPDATED: Generate all character images using the new function
  const handleAiGeneratedImage = async (allImages = false) => {
    setShowImageOptions(false);
    setSizeLimitWarning(false);

    if (allImages) {
      try {
        setRegenerating(true);
        setIsGenerating(true);

        const charactersToProcess = displayCharacters;

        if (charactersToProcess.length === 0) return;

        for (let i = 0; i < charactersToProcess.length; i++) {
          const character = charactersToProcess[i];

          const hasDescriptionChanged = isCharacterDescriptionChanged(
            projectId,
            character.id,
          );

          if (character.image_url && !hasDescriptionChanged) {
            continue;
          }

          const loadingCharacter = { ...character, isLoading: true };

          updateCharacter(loadingCharacter, contentType);
          if (selectedCharacter?.id === character.id) {
            setSelectedCharacter(loadingCharacter);
          }

          // Don't add current character to queue - it's currently generating
          // Only add characters that are waiting to be generated
          const queuedIds: string[] = [];

          charactersToProcess.slice(i + 1).forEach((char) => {
            const charHasDescriptionChanged = isCharacterDescriptionChanged(
              projectId,
              char.id,
            );

            // Add to queue if no image OR description has changed
            if (!char.image_url || charHasDescriptionChanged) {
              queuedIds.push(char.id);
            }
          });
          dispatch(setQueuedCharacterIds(queuedIds));

          try {
            if (currentProject?.project_type === "SHORTFILM" && storyboard) {
              const result = await generateCharacterImageForFilm({
                character: character,
                projectId: currentProject.id,
                shortfilmId: storyboard.id,
              });

              const updatedCharacter = {
                ...character,
                image_url: result.image_url,
                isLoading: false,
              };

              updateCharacter(updatedCharacter, contentType);
              if (selectedCharacter?.id === character.id) {
                setSelectedCharacter(updatedCharacter);
              }
              clearCharacterDescriptionChange(projectId, character.id);
            } else if (script) {
              await generateCharacterImage(character, script.id);
              clearCharacterDescriptionChange(projectId, character.id);
            }
          } catch (error) {
            const failedCharacter = { ...character, isLoading: false };

            updateCharacter(failedCharacter, contentType);
            if (selectedCharacter?.id === character.id) {
              setSelectedCharacter(failedCharacter);
            }
          }
        }
      } catch (error) {
        displayCharacters.forEach((char) => {
          const updatedChar = { ...char, isLoading: false };

          updateCharacter(updatedChar, contentType);
          if (selectedCharacter?.id === char.id) {
            setSelectedCharacter(updatedChar);
          }
        });

        addToast({
          title: "Generation Failed",
          description: "Failed to generate character images. Please try again.",
          color: "danger",
        });
      } finally {
        setIsGenerating(false);
        setRegenerating(false);
        dispatch(clearCharacterQueue());

        recalculateProjectSteps();
        if (true) {
          setCurrentStep(currentStep + 1);
        }
      }
    } else if (selectedCharacter) {
      // Generate single character image
      try {
        setIsGenerating(true);
        setRegenerating(true);

        if (currentProject?.project_type === "SHORTFILM" && storyboard) {
          // Set loading state immediately for UI feedback
          const loadingCharacter = { ...selectedCharacter, isLoading: true };

          setSelectedCharacter(loadingCharacter);
          updateCharacter(loadingCharacter, contentType);

          // Don't add to queue - character is currently generating

          const result = await generateCharacterImageForFilm({
            character: selectedCharacter,
            projectId: currentProject.id,
            shortfilmId: storyboard.id,
          });

          const updatedCharacter = {
            ...selectedCharacter,
            image_url: result.image_url,
            isLoading: false,
          };

          updateCharacter(updatedCharacter, contentType);
          clearCharacterDescriptionChange(projectId, selectedCharacter.id);
        } else if (script) {
          // Don't add to queue - character is currently generating
          await generateCharacterImage(selectedCharacter, script.id);
          clearCharacterDescriptionChange(projectId, selectedCharacter.id);
        }
      } catch (error) {
        // Clear loading state on error for SHORTFILM characters
        if (currentProject?.project_type === "SHORTFILM" && selectedCharacter) {
          const errorCharacter = { ...selectedCharacter, isLoading: false };

          setSelectedCharacter(errorCharacter);
          updateCharacter(errorCharacter, contentType);

          // Remove character from queue on error
          dispatch(removeFromCharacterQueue(selectedCharacter.id));
        }

        addToast({
          title: "Generation Failed",
          description: "Failed to generate character image. Please try again.",
          color: "danger",
        });
      } finally {
        setIsGenerating(false);
        setRegenerating(false);

        // Remove character from queue on completion/error
        if (selectedCharacter) {
          dispatch(removeFromCharacterQueue(selectedCharacter.id));
        }

        recalculateProjectSteps();
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleCustomGeneratedImage = () => {
    if (!selectedCharacter) {
      return;
    }
    const fileInput = document.createElement("input");

    setSizeLimitWarning(false);

    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.style.display = "none";

    fileInput.onchange = (event: Event) => {
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];

      if (file) {
        // Validate file type
        const validImageTypes = [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
        ];

        if (!validImageTypes.includes(file.type)) {
          addToast({
            title: "Invalid File Type",
            description:
              "Please upload a valid image file (JPEG, PNG, or WebP)",
            color: "warning",
          });

          return;
        }

        // Validate file size (e.g., max 1MB)
        const maxSize = 1 * 1024 * 1024; // 1MB in bytes

        if (file.size > maxSize) {
          setSizeLimitWarning(true);
          addToast({
            title: "File Too Large",
            description: "Please upload an image smaller than 1MB",
            color: "warning",
          });

          return;
        }

        handleImageUpload(file);
      }
    };

    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
    setShowImageOptions(false);
  };

  const handleImageUpload = useCallback(
    async (file: File) => {
      const contentId =
        contentType === "SHORTFILM" ? storyboard?.id : script?.id;

      if (!file || !selectedCharacter || !contentId) {
        addToast({
          title: "Upload Error",
          description: "No file selected or character not found",
          color: "warning",
        });

        return;
      }

      try {
        setUploadingImage(true);
        await uploadCharacterImage(
          selectedCharacter,
          contentId,
          file,
          contentType,
        );

        addToast({
          title: "Image Uploaded Successfully",
          description: `Character image for ${selectedCharacter.name} has been updated`,
          color: "success",
        });
      } catch (error) {
        addToast({
          title: "Upload Failed",
          description: "Failed to upload image. Please try again.",
          color: "danger",
        });
      } finally {
        setUploadingImage(false);
      }
    },
    [selectedCharacter, script],
  );

  const allCharactersHaveImages = () => {
    const currentCharacters = displayCharacters;

    if (currentCharacters.length === 0) return false;

    return currentCharacters.every(
      (character) =>
        character.image_url !== null &&
        character.image_url !== undefined &&
        character.image_url !== "",
    );
  };

  // Add this helper function to check if any character is still loading
  const anyCharacterLoading = () => {
    const currentCharacters = displayCharacters;

    return currentCharacters.some((character) => character.isLoading === true);
  };

  const handleEditClick = (field: "name" | "description") => {
    setEditingField(field);
    setEditFormData((prev) => ({
      ...prev,
      [field]: selectedCharacter ? selectedCharacter[field] : "",
    }));
    setEditErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditChange = (field: "name" | "description", value: string) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
    setEditErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditSave = (field: "name" | "description") => {
    if (!editFormData[field]?.trim()) {
      setEditErrors((prev) => ({
        ...prev,
        [field]: `${field.charAt(0).toUpperCase() + field.slice(1)} cannot be empty`,
      }));

      return;
    }

    // Update the character in Redux store
    if (selectedCharacter) {
      const originalCharacter = { ...selectedCharacter };
      const updatedCharacter = {
        ...selectedCharacter,
        [field]: editFormData[field],
      };

      setLoadingDesc(true);
      setSelectedCharacter(updatedCharacter);
      updateCharacter(updatedCharacter, contentType);
      handleEditDescription()
        .then(() => {
          updateCharacter(updatedCharacter, contentType);
          setSelectedCharacter(updatedCharacter);
          setLoadingDesc(false);
          if (field === "description") {
            markCharacterDescriptionChanged(projectId, selectedCharacter.id);
          }
        })
        .catch((error) => {
          updateCharacter(originalCharacter, contentType);
          setSelectedCharacter(originalCharacter);
          setLoadingDesc(false);
          addToast({
            title: "Update Failed",
            description: "Failed to update character. Please try again.",
            color: "danger",
          });
        });
      // Store to localStorage
    }

    setEditingField(null);
    setEditErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEditCancel = () => {
    setEditingField(null);
  };

  const handleEditDescription = async () => {
    if (!selectedCharacter) {
      return;
    }
    const ContentId = contentType === "SHORTFILM" ? storyboard?.id : script?.id;

    try {
      setNewCharacterLoading(true);

      const token = Cookies.get("token") || "";

      const requestBody = {
        new_description: editFormData.description,
        character_id: selectedCharacter.id,
        ...(contentType === "SHORTFILM"
          ? { shortfilm_id: ContentId }
          : { trailer_id: ContentId }),
      };

      const endpoint =
        contentType === "SHORTFILM"
          ? `${config.apiUrl}/api/v1/shortfilm/character/edit`
          : `${config.apiUrl}/api/v1/trailer/character/edit`;

      const response =
        contentType === "SHORTFILM"
          ? await axios.patch(endpoint, requestBody, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : await axios.post(endpoint, requestBody, {
              headers: { Authorization: `Bearer ${token}` },
            });

      if (response.status === 200 && response.data.character) {
        updateCharacter(response.data.character, contentType);
        addToast({
          title: "Description Updated",
          description: "Character description has been updated successfully.",
          color: "success",
        });
        handleInputChange("description", response.data.character.description);
      } else {
        throw new Error("Failed to generate character description");
      }
    } catch (error) {
      throw error;
    } finally {
      setNewCharacterLoading(false);
      if (allCharactersHaveImages()) {
        setTimeout(() => startNextStep("trailer-character-edit-tour"), 100);
      } else {
        setTimeout(() => {
          setCurrentStep(currentStep + 1);
        }, 100);
      }
    }
  };

  const handleContinuetoScene = () => {
    storeProjectDataLocal(projectId, {
      currentStep: 3,
    });
    onContinue();
  };

  const handleBackNavigation = () => {
    onBack();
  };

  const displayCharacters = useMemo(() => {
    const sortCharactersByRole = (characters: Character[]) => {
      return [...characters].sort((a, b) => {
        const roleA = a.role.toLowerCase();
        const roleB = b.role.toLowerCase();

        const priorityA = roleA === "main character" ? 1 : 2;
        const priorityB = roleB === "main character" ? 1 : 2;

        return priorityA - priorityB;
      });
    };

    if (currentProject?.project_type === "SHORTFILM") {
      if (charactersFromStoryboard.length > 0) {
        return sortCharactersByRole(charactersFromStoryboard);
      }
      if (localCharacters.length > 0) {
        return sortCharactersByRole(localCharacters);
      }

      return [];
    } else {
      if (characters.length > 0) {
        return sortCharactersByRole(characters);
      }
      if (localCharacters.length > 0) {
        return sortCharactersByRole(localCharacters);
      }

      return [];
    }
  }, [
    currentProject?.project_type,
    characters,
    charactersFromStoryboard,
    localCharacters,
  ]);

  useEffect(() => {
    if (selectedCharacter) {
      const currentCharacters = displayCharacters;
      const updatedCharacter = currentCharacters.find(
        (char) => char.id === selectedCharacter.id,
      );

      if (
        updatedCharacter &&
        updatedCharacter.id === selectedCharacter.id &&
        (updatedCharacter.image_url !== selectedCharacter.image_url ||
          updatedCharacter.isLoading !== selectedCharacter.isLoading)
      ) {
        setSelectedCharacter(updatedCharacter);
      }
    }
  }, [displayCharacters]);

  const isCurrentCharacterDescriptionChanged = () => {
    if (!selectedCharacter) return false;

    return isCharacterDescriptionChanged(projectId, selectedCharacter.id);
  };

  const checkIfAnyScenesGenerated = useCallback(() => {
    if (!currentProjectData) return false;
    const sceneStep = currentProjectData.steps.find(
      (step) => step.id === "scene",
    );

    if (
      sceneStep &&
      (sceneStep.status === "in_progress" || sceneStep.status === "completed")
    ) {
      return true;
    }

    if (currentProject?.project_type === "SHORTFILM") {
      if (storyboard?.segments) {
        return storyboard.segments.some(
          (segment) =>
            segment.scenes && segment.scenes.some((scene) => scene.video_url),
        );
      }
    } else {
      if (script?.scenes) {
        return script.scenes.some((scene) => scene.video_url);
      }
    }

    return false;
  }, [currentProjectData, currentProject?.project_type, storyboard, script]);

  const hasAnyCharacterDescriptionChanged = useCallback(() => {
    return displayCharacters.some((character) =>
      isCharacterDescriptionChanged(projectId, character.id),
    );
  }, [displayCharacters, projectId]);

  const OverAllLoading =
    isGenerating ||
    isLoading.characters ||
    regenerating ||
    newCharacterLoading ||
    anyCharacterLoading();

  // Show skeleton during initial load
  if (isInitialLoading) {
    return (
      <div className="bg-black min-h-screen text-white">
        <MainLayout>
          <div className="mx-auto pt-4">
            <h1 className={h5({ class: "text-center text-white" })}>
              Character Manager
            </h1>
            <p className={b2({ class: "text-center text-neutral-400 mb-2" })}>
              Review and customize your characters
            </p>
          </div>
          <ProgressBar
            currentStep={2}
            isFilm={contentType === "SHORTFILM" ? true : false}
          />

          <div className="flex flex-col-reverse md:flex-row items-start w-full gap-5 pb-8 mt-4">
            {/* Character List Skeleton */}
            <Card className="w-full md:w-5/12 border border-white border-opacity-25 bg-black rounded-[36px] p-3 flex flex-col gap-2 md:gap-6">
              <CardHeader className="w-full justify-between">
                <Skeleton className="h-6 w-32 rounded-lg" />
              </CardHeader>
              <Divider className="bg-white bg-opacity-25" />
              <CardBody className="w-full flex flex-col gap-4">
                {[1, 2].map((index) => (
                  <CharacterCardSkeleton key={index} />
                ))}
              </CardBody>
            </Card>

            {/* Character Details Skeleton */}
            <div className="flex w-full md:w-3/4 flex-col gap-4">
              <Card className="w-full border border-white border-opacity-25 bg-black rounded-[36px] p-3 md:p-8 flex flex-col gap-2 md:gap-3">
                <CardHeader className="w-full justify-between">
                  <Skeleton className="h-6 w-48 rounded-lg" />
                  <Skeleton className="h-10 w-40 rounded-full" />
                </CardHeader>
                <Divider className="bg-white bg-opacity-25" />
                <CardBody className="w-full">
                  <CharacterDetailsSkeleton />
                </CardBody>
              </Card>

              {/* Navigation Skeleton */}
              <div className="hidden md:flex flex-row justify-between w-full gap-12">
                <Skeleton className="h-12 w-full rounded-full" />
                <Skeleton className="h-12 w-full rounded-full" />
              </div>
            </div>
          </div>
        </MainLayout>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen text-white">
      <MainLayout>
        <div className="mx-auto pt-4">
          <h1 className={h5({ class: "text-center text-white" })}>
            Character Manager
          </h1>
          <p className={b2({ class: "text-center text-neutral-400 mb-2" })}>
            Review and customize your characters
          </p>
        </div>
        <ProgressBar
          currentStep={2}
          isFilm={contentType === "SHORTFILM" ? true : false}
          isLoading={OverAllLoading}
        />
        <div className="flex flex-col-reverse md:flex-row items-start w-full gap-5 pb-8 mt-4 min-h-[32rem] h-[70vh]">
          <Card className="w-full md:w-5/12 border border-white border-opacity-25 bg-black rounded-[36px] p-3 flex flex-col gap-2 h-full">
            <CardHeader className="w-full flex-wrap justify-between gap-2">
              <h6
                className={h7({
                  class: "text-white font-semibold text-xl text-nowrap",
                })}
              >
                Character List
              </h6>
              {!allCharactersHaveImages() && (
                <Button
                  className="text-black px-2 md:px-6 py-2 rounded-[36px] font-medium text-wrap text-xs md:text-sm"
                  endContent={<GenerateSceneIcon className="text-black" />}
                  id="trailer-character-step-2"
                  isDisabled={regenerating || isLoading.characters}
                  isLoading={false}
                  style={{ backgroundColor: colors.primary[400] }}
                  onPress={() => handleAiGeneratedImage(true)}
                >
                  {regenerating || isLoading.characters ? (
                    <div className="flex items-center gap-2">
                      <Spinner color="default" size="sm" />
                      <span>Generating...</span>
                    </div>
                  ) : (
                    "Generate All Characters"
                  )}
                </Button>
              )}
            </CardHeader>
            <Divider className="bg-white bg-opacity-25" />
            <CardBody className="w-full flex flex-col gap-4 h-full overflow-y-auto custom-scrollbar">
              {displayCharacters.map((character) => (
                <Card
                  key={`character-card-${character.id}-${character.name}`}
                  isPressable
                  className={cn(
                    `flex flex-row w-full p-0 md:p-2 cursor-pointer transition-all duration-200 bg-transparent flex-shrink-0 ${
                      selectedCharacter?.name === character.name
                        ? "border border-primary-500 border-opacity-50 bg-[#141414]"
                        : ""
                    }`,
                  )}
                  onPress={() => setSelectedCharacter(character)}
                >
                  <CardBody className={`w-full flex flex-row gap-4`}>
                    <div
                      key={`avatar-container-${character.id}`}
                      className="flex-shrink-0"
                    >
                      {character.isLoading ? (
                        <Avatar
                          key={`avatar-loading-${character.id}`}
                          icon={
                            <div className="flex items-center justify-center h-full w-full">
                              <Spinner color="primary" size="sm" />
                            </div>
                          }
                          size="lg"
                        />
                      ) : queuedCharacterIds.includes(character.id) ? (
                        <Avatar
                          key={`avatar-queued-${character.id}`}
                          className="bg-gray-800"
                          icon={
                            <div className="flex items-center justify-center h-full w-full">
                              <span className="text-xs text-gray-400">
                                Queued
                              </span>
                            </div>
                          }
                          size="lg"
                        />
                      ) : (
                        <Avatar
                          key={`avatar-loaded-${character.id}`}
                          ImgComponent={Image}
                          size="lg"
                          src={character.image_url || ""}
                        />
                      )}
                    </div>
                    <div
                      key={`character-info-${character.id}`}
                      className="flex flex-col"
                    >
                      <h6 className={b1({ class: "text-white font-semibold" })}>
                        {character.name}
                      </h6>
                      <div className="flex flex-row gap-3 items-center">
                        <p className={b2({ class: "text-white-400" })}>
                          {character.role.split("-")[0]}
                        </p>
                      </div>
                    </div>
                  </CardBody>
                  <div className="flex flex-shrink-0 items-center">
                    {isCharacterDescriptionChanged(projectId, character.id) &&
                      character.image_url && (
                        <div className="h-auto p-1 rounded-full bg-yellow-800/10 text-yellow-500">
                          <HiExclamationCircle size={26} />
                        </div>
                      )}
                  </div>
                </Card>
              ))}
              {displayCharacters.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full w-full">
                  <ProjectNotFound />
                </div>
              )}
            </CardBody>
          </Card>

          <div className="flex w-full md:w-3/4 flex-col gap-4 h-full">
            <Card
              className="w-full h-full border border-white border-opacity-25 bg-black rounded-[36px] p-3 flex flex-col gap-2 md:gap-3"
              style={{
                background:
                  "linear-gradient(black, black) padding-box, linear-gradient(0deg, #9EFF3E -56.49%, rgba(158, 255, 62, 0.25) 156.85%) border-box",
                border: "1px solid transparent",
                boxShadow: "0px 4px 4px 0px rgba(158, 255, 62, 0.25)",
              }}
            >
              <CardHeader className="w-full justify-between gap-2">
                <div className="flex flex-col">
                  <div className="flex  items-center gap-2">
                    <h6
                      className={h7({
                        class: "text-white font-semibold text-base md:text-xl",
                      })}
                    >
                      Design Character: {selectedCharacter?.name}
                    </h6>
                    {isCurrentCharacterDescriptionChanged() &&
                      selectedCharacter?.image_url && (
                        <Chip
                          className="h-auto"
                          color="warning"
                          startContent={<HiExclamationCircle size={22} />}
                          variant="flat"
                        >
                          <p className="text-wrap py-1.5">
                            Regenerate image to reflect changes.
                          </p>
                        </Chip>
                      )}
                    {sizeLimitWarning && (
                      <Chip
                        className="h-auto"
                        color="warning"
                        startContent={<HiExclamationCircle size={22} />}
                        variant="flat"
                      >
                        <p className="text-wrap py-1.5">
                          File size exceeds 1MB. Please upload a smaller file.
                        </p>
                      </Chip>
                    )}
                  </div>

                  {selectedCharacter &&
                    characterErrors[selectedCharacter.id] && (
                      <p className="text-rose-500 font-light max-w-sm">
                        Character image not generated. Please try again.
                      </p>
                    )}
                </div>

                {selectedCharacter?.image_url &&
                  !checkIfAnyScenesGenerated() &&
                  isCurrentCharacterDescriptionChanged() && (
                    <Button
                      className="text-black px-2 md:px-6 py-2 rounded-[36px] font-medium text-wrap text-xs md:text-sm"
                      id="trailer-character-edit-step-1"
                      isDisabled={regenerating || isLoading.characters}
                      isLoading={false}
                      style={{
                        backgroundColor: colors.primary[400],
                      }}
                      onPress={() => handleAiGeneratedImage(false)}
                      // endContent={<GenerateSceneIcon className="text-black" />}
                    >
                      {regenerating && selectedCharacter?.isLoading ? (
                        <div className="flex items-center gap-2">
                          <Spinner color="default" size="sm" />
                          <span>Generating...</span>
                        </div>
                      ) : (
                        "Regenerate a Character"
                      )}
                    </Button>
                  )}
              </CardHeader>
              <Divider className="bg-white bg-opacity-25" />
              {!selectedCharacter ? (
                <div className="flex flex-col items-center justify-center min-h-96 h-full w-full">
                  <p className="text-gray-400">No characters found!</p>
                </div>
              ) : (
                <CardBody
                  className="w-full flex flex-col xl:flex-row gap-4 overflow-x-hidden custom-scrollbar"
                  id="scrollable-viewport-character"
                >
                  <div className="aspect-square relative bg-[#141414] rounded-3xl md:overflow-visible overflow-hidden">
                    {selectedCharacter?.isLoading ? (
                      <div className="flex flex-col items-center justify-center h-full w-full">
                        <div className="mb-3">
                          <Spinner color="primary" size="md" />
                        </div>
                        <span className="text-gray-300 text-sm">
                          Generating character...
                        </span>
                      </div>
                    ) : queuedCharacterIds.includes(
                        selectedCharacter?.id || "",
                      ) ? (
                      <div className="flex flex-col items-center justify-center h-full w-full">
                        <div className="mb-3">
                          <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                        </div>
                        <span className="text-gray-400 text-sm">
                          Queued for generation...
                        </span>
                      </div>
                    ) : selectedCharacter && selectedCharacter?.image_url ? (
                      <Image
                        alt={selectedCharacter?.name}
                        className="w-full h-full object-cover rounded-3xl"
                        src={selectedCharacter?.image_url || ""}
                        style={{ objectPosition: "center" }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full w-full">
                        <LucideImage className="text-gray-400 mb-2" size={48} />
                        <span className="text-gray-400 text-sm mb-2">
                          No image generated
                        </span>
                        {!selectedCharacter?.isLoading &&
                          !queuedCharacterIds.includes(
                            selectedCharacter?.id || "",
                          ) && (
                            <div className="flex flex-col gap-3 w-3/4">
                              <Button
                                className="bg-[#9EFF3E] h-[40px] text-black font-semibold w-full py-2 rounded-full text-sm"
                                endContent={
                                  <GenerateSceneIcon className="text-black" />
                                }
                                isDisabled={selectedCharacter?.isLoading}
                                isLoading={
                                  uploadingImage && selectedCharacter?.isLoading
                                }
                                onPress={() => handleAiGeneratedImage()}
                              >
                                Generate with AI
                              </Button>

                              {!queuedCharacterIds.includes(
                                selectedCharacter?.id || "",
                              ) && (
                                <div className="relative">
                                  <Button
                                    className="bg-transparent border-2 border-[#9EFF3E] h-[40px] text-[#9EFF3E] font-semibold w-full py-2 rounded-full hover:bg-[#9EFF3E] hover:text-black text-sm"
                                    endContent={<CloudUpload />}
                                    isDisabled={selectedCharacter?.isLoading}
                                    isLoading={
                                      uploadingImage &&
                                      selectedCharacter?.isLoading
                                    }
                                    onPress={handleCustomGeneratedImage}
                                  >
                                    Upload Image
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col w-full md:w-auto h-full">
                    <div
                      className={`w-full flex flex-col pb-6 ${editingField === "name" ? "gap-2" : "gap-4"}`}
                    >
                      <div className="flex flex-row justify-between w-full">
                        <p
                          className={b2({
                            class: "text-white font-semibold",
                          })}
                        >
                          Character Name
                        </p>
                        {/* {editingField === "name" ? (
                          <div className="flex gap-2">
                            <Tooltip content="Save changes">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-primary-500 hover:text-black"
                                size="sm"
                                onPress={() => handleEditSave("name")}
                              >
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
                              </Button>
                            </Tooltip>
                            <Tooltip content="Cancel">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-red"
                                size="sm"
                                onPress={handleEditCancel}
                              >
                                <FiX size={16} />
                              </Button>
                            </Tooltip>
                          </div>
                        ) : null} */}
                      </div>
                      {editingField === "name" ? (
                        <div className="flex flex-col gap-2">
                          <Input
                            classNames={{
                              base: "max-w-full",
                              inputWrapper: `bg-black border-[#393939] rounded-xl h-full px-6 py-4 text-base ${
                                editErrors.name ? "border-red-500" : ""
                              }`,
                              input: "text-white text-base",
                            }}
                            value={editFormData.name}
                            variant="bordered"
                            onChange={(e) =>
                              handleEditChange("name", e.target.value)
                            }
                          />
                          {editErrors.name && (
                            <p className="text-red-500 text-sm mt-1">
                              {editErrors.name}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Card className="rounded-xl">
                          <CardBody
                            className={`px-4 py-2 flex flex-row items-center ${editingField === "description" || editingField === null ? "justify-between" : ""}`}
                          >
                            <p
                              className={b2({
                                class: "text-white",
                              })}
                            >
                              {selectedCharacter?.name}
                            </p>
                            {/* comment out until backend api generated */}
                            {/* {editingField === "description" ||
                            editingField === null ? (
                              <Tooltip content="Edit name">
                                <Button
                                  isIconOnly
                                  className="bg-transparent text-white hover:bg-white/10"
                                  size="sm"
                                  onPress={() => handleEditClick("name")}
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
                            ) : null} */}
                          </CardBody>
                        </Card>
                      )}
                    </div>

                    <div
                      className={`w-full h-full flex flex-col ${editingField === "description" ? "gap-2" : "gap-4"}`}
                      id="trailer-character-step-1"
                    >
                      <div className="flex flex-row justify-between w-full">
                        <p
                          className={b2({
                            class: "text-white font-semibold",
                          })}
                        >
                          Character Description
                        </p>
                        {editingField === "description" ? (
                          <div className="flex gap-2 h-full">
                            <Tooltip content="Save changes">
                              <Button
                                isIconOnly
                                className="bg-transparent hover:bg-primary-500 hover:text-black"
                                size="sm"
                                onPress={() => handleEditSave("description")}
                              >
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
                              </Button>
                            </Tooltip>
                            <Tooltip content="Cancel">
                              <Button
                                isIconOnly
                                className="bg-transparent text-white hover:bg-red"
                                size="sm"
                                onPress={handleEditCancel}
                              >
                                <FiX size={16} />
                              </Button>
                            </Tooltip>
                          </div>
                        ) : null}
                      </div>
                      {editingField === "description" ? (
                        <div className="flex flex-col gap-2 h-full">
                          <Textarea
                            classNames={{
                              input: "text-white text-base",
                              base: "resize-none",
                              inputWrapper: "bg-black border-none p-0",
                            }}
                            maxRows={6}
                            minRows={6}
                            rows={6}
                            value={editFormData.description}
                            variant="bordered"
                            onChange={(e) =>
                              handleEditChange("description", e.target.value)
                            }
                          />
                          {editErrors.description && (
                            <p className="text-red-500 text-sm">
                              {editErrors.description}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Card className="rounded-xl h-full">
                          <CardBody
                            className={`px-4 py-2 flex flex-row ${editingField === "name" || editingField === null ? "justify-between" : ""}`}
                          >
                            <p
                              className={b2({
                                class: "text-white",
                              })}
                            >
                              {selectedCharacter?.description}
                            </p>
                            {/* only show regenrate btn when no scene are genrated and desc is edited */}
                            {!selectedCharacter?.isLoading &&
                            !checkIfAnyScenesGenerated() &&
                            (editingField === "name" ||
                              editingField === null) ? (
                              <Tooltip content="Edit Description">
                                <Button
                                  isIconOnly
                                  className="bg-transparent text-white hover:bg-white/10"
                                  isLoading={loadingDesc}
                                  size="sm"
                                  onPress={() => handleEditClick("description")}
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
                            ) : null}
                          </CardBody>
                        </Card>
                      )}
                    </div>
                  </div>
                </CardBody>
              )}
            </Card>
            <div className="hidden md:flex flex-row justify-between w-full gap-4">
              <Button
                className={b2({
                  class: "rounded-[36px] w-full h-12 py-3 border-secondary-100",
                })}
                startContent={<HiArrowLeft />}
                variant="bordered"
                onPress={handleBackNavigation}
              >
                {contentType === "SHORTFILM"
                  ? "Back to Storyboard"
                  : "Back to Script"}
              </Button>
              <Tooltip
                showArrow
                color="warning"
                content={
                  hasAnyCharacterDescriptionChanged()
                    ? "Description updated. Regenerate image to reflect changes."
                    : "No changes to character descriptions"
                }
                isDisabled={!hasAnyCharacterDescriptionChanged()}
              >
                <Button
                  className={b2({
                    class:
                      "rounded-[36px] w-full h-12 py-3 bg-primary-500 text-black disabled:bg-primary-800",
                  })}
                  disabled={
                    isGenerating ||
                    isLoading.characters ||
                    regenerating ||
                    newCharacterLoading ||
                    anyCharacterLoading() ||
                    !allCharactersHaveImages() ||
                    hasAnyCharacterDescriptionChanged()
                  }
                  endContent={<HiArrowRight />}
                  id="trailer-character-step-3"
                  variant="bordered"
                  onPress={handleContinuetoScene}
                >
                  Continue to Scene
                </Button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* for mobile screen */}
        {/* <div className="flex md:hidden flex-row justify-between w-full gap-12">
          <Button
            className={b2({
              class: "rounded-[36px] w-full h-12 py-3 border-secondary-100",
            })}
            startContent={<HiArrowLeft />}
            variant="bordered"
            onPress={handleBackNavigation}
          >
            {contentType === "SHORTFILM"
              ? "Back to Storyboard"
              : "Back to Script"}
          </Button>
          <Button
            className={b2({
              class:
                "rounded-[36px] w-full h-12 py-3 bg-primary-500 text-black disabled:bg-primary-800",
            })}
            disabled={
              isGenerating ||
              isLoading.characters ||
              regenerating ||
              newCharacterLoading ||
              anyCharacterLoading() ||
              !allCharactersHaveImages()
            }
            endContent={<HiArrowRight />}
            variant="bordered"
            onPress={handleContinuetoScene}
          >
            Continue to Scene
          </Button>
        </div> */}
      </MainLayout>

      <Modal
        hideCloseButton
        className="bg-transparent"
        isOpen={isOpen}
        size="md"
        onClose={onClose}
      >
        <ModalContent className="bg-[#141414] rounded-xl p-4">
          <ModalHeader className="flex justify-between items-center mb-4">
            <h2 className={h7({ class: "font-semibold text-white" })}>
              Create New Character
            </h2>
            <Button
              isIconOnly
              className="bg-transparent text-gray-400 hover:text-white"
              variant="light"
              onPress={onClose}
            >
              <FiX size={24} />
            </Button>
          </ModalHeader>

          <ModalBody>
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-4">Character Name</h3>
              <Input
                classNames={{
                  base: "max-w-full",
                  inputWrapper: `bg-black border-[#393939] rounded-lg h-14 ${
                    errors.name ? "border-red-500" : ""
                  }`,
                  input: "text-white text-base",
                }}
                errorMessage={errors.name}
                isInvalid={!!errors.name}
                placeholder="Enter your character name"
                value={formData.name}
                variant="bordered"
                onChange={(e) => handleInputChange("name", e.target.value)}
              />
            </div>
            <div className="mb-4">
              <h3 className="text-white font-semibold mb-4">
                Describe your Character
              </h3>
              <div
                className={`flex flex-col w-full bg-black rounded-lg p-3 gap-2 items-end border ${
                  errors.description ? "border-red-500" : "border-[#393939]"
                } hover:border-[#71717a] focus-within:border-white`}
              >
                <Textarea
                  classNames={{
                    input: "text-white text-base",
                    base: "resize-none",
                    inputWrapper: "bg-black border-none p-0",
                  }}
                  isInvalid={!!errors.description}
                  maxRows={3}
                  minRows={3}
                  placeholder="Describe your scene..."
                  rows={3}
                  value={formData.description}
                  variant="bordered"
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                />
                <div
                  className={`flex flex-row w-full ${errors.description ? "justify-between" : "justify-end"}`}
                >
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                  <Tooltip content="Generate description with AI">
                    <Button
                      isIconOnly
                      className="rounded-full w-8 h-8 min-w-8 p-0"
                    >
                      {newCharacterLoading ? (
                        <Spinner color="primary" size="sm" />
                      ) : (
                        <GenerateSceneIcon size={16} />
                      )}
                    </Button>
                  </Tooltip>
                </div>
              </div>
            </div>
          </ModalBody>
          <ModalFooter className="px-8 py-6 flex justify-center">
            <Button
              className="bg-[#9EFF3E] h-[42px] text-black font-semibold w-full py-6 rounded-full"
              isLoading={false}
              onPress={() => {}}
            >
              {newCharacterLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <Spinner color="default" size="sm" />
                  <span>Creating a new character...</span>
                </div>
              ) : (
                "Create New character"
              )}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* image options */}
      <Modal
        hideCloseButton
        className="bg-transparent"
        isOpen={false}
        size="md"
        onClose={() => setShowImageOptions(false)}
      >
        <ModalContent className="bg-[#141414] rounded-xl p-4 py-6">
          <ModalHeader className="flex justify-between items-center">
            <h2 className={h7({ class: "font-semibold text-white" })}>
              Choose Image Option
            </h2>
            <Button
              isIconOnly
              className="bg-transparent text-gray-400 hover:text-white"
              variant="light"
              onPress={() => setShowImageOptions(false)}
            >
              <FiX size={24} />
            </Button>
          </ModalHeader>

          <ModalBody className="flex flex-col gap-4">
            <p className={b2({ class: "text-gray-300 text-center mb-4" })}>
              Would you like to generate all character image&apos;s using AI or
              upload your own image?
            </p>

            <Button
              className="bg-[#9EFF3E] h-[48px] text-black font-semibold w-full py-3 rounded-full"
              endContent={<GenerateSceneIcon className="text-black" />}
              isDisabled={regenerating}
              isLoading={regenerating}
              onPress={() => handleAiGeneratedImage(true)}
            >
              {regenerating ? "Generating..." : "Generate All with AI"}
            </Button>

            {currentProject?.project_type !== "SHORTFILM" && (
              <div className="relative">
                <Button
                  className="bg-transparent border-2 border-[#9EFF3E] h-[48px] text-[#9EFF3E] font-semibold w-full py-3 rounded-full hover:text-primary-500"
                  endContent={<CloudUpload />}
                  onPress={handleCustomGeneratedImage}
                >
                  {uploadingImage ? "Uploading..." : "Upload Image"}
                </Button>
              </div>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
