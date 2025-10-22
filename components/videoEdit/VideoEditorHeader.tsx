"use client";

import React, { useState } from "react";
import {
  Button,
  Input,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/react";
import { FiSave, FiPlus, FiChevronDown } from "react-icons/fi";
import { useRouter } from "next/navigation";

import { useVideoProject } from "@/hooks/useVideoProject";

export default function VideoEditorHeader() {
  const router = useRouter();
  const { activeProject, saveProject, renameCurrentProject, createNewProject } =
    useVideoProject();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [projectName, setProjectName] = useState(activeProject?.name || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await saveProject();
      // Show success toast
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to save project:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRename = async () => {
    if (projectName.trim() && projectName !== activeProject?.name) {
      try {
        setIsSaving(true);
        await renameCurrentProject(projectName);
        onClose();
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Failed to rename:", error);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleNewProject = async () => {
    try {
      const project = await createNewProject();

      router.push(`/editor/${project.id}`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to create project:", error);
    }
  };

  return (
    <div className="bg-neutral-950 border-b border-neutral-800 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Dropdown>
          <DropdownTrigger>
            <Button
              isIconOnly
              className="bg-primary-500/20 hover:bg-primary-500/30 text-white"
              startContent={<FiPlus size={20} />}
              variant="flat"
            >
              <FiChevronDown size={16} />
            </Button>
          </DropdownTrigger>
          <DropdownMenu>
            <DropdownItem
              key="new"
              startContent={<FiPlus size={16} />}
              onClick={handleNewProject}
            >
              New Project
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>

        <div className="flex items-center gap-2">
          <h1 className="text-white font-semibold">{activeProject?.name}</h1>
          {activeProject?.isUntitled && (
            <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded">
              Untitled
            </span>
          )}
          <Button
            isIconOnly
            className="text-white/60 hover:text-white"
            size="sm"
            variant="light"
            onClick={onOpen}
          >
            <FiChevronDown size={16} />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          className="bg-primary-500 hover:bg-primary-600 text-white font-semibold"
          isLoading={isSaving}
          startContent={<FiSave size={20} />}
          onClick={handleSave}
        >
          Save
        </Button>

        <Button
          className="text-white/60 hover:text-white"
          variant="light"
          onClick={() => router.push("/projects")}
        >
          Projects
        </Button>
      </div>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalContent>
          <ModalHeader>Rename Project</ModalHeader>
          <ModalBody>
            <Input
              label="Project Name"
              placeholder="Enter project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={onClose}>
              Cancel
            </Button>
            <Button
              className="bg-primary-500 text-white"
              isLoading={isSaving}
              onPress={handleRename}
            >
              Rename
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
