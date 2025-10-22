"use client";

import React, { useState } from "react";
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
  Tooltip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { useRouter } from "next/navigation";
import { FiPlus, FiEdit2, FiTrash2, FiMoreVertical } from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";

import MainLayout from "@/components/mainLayout";
import { useVideoProject } from "@/hooks/useVideoProject";
import { b2, h5 } from "@/components/primitives";

export default function VideoProjectsPage() {
  const router = useRouter();
  const { projects, isLoading, createNewProject, openProject, deleteProject } =
    useVideoProject();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [newProjectName, setNewProjectName] = useState("");

  const handleCreateNew = async () => {
    try {
      const project = await createNewProject();

      router.push(`/editor/${project.id}`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to create project:", error);
    }
  };

  const handleOpenProject = async (projectId: string) => {
    try {
      await openProject(projectId);

      router.push(`/editor/${projectId}`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to open project:", error);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await deleteProject(projectId);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to delete project:", error);
    }
  };

  const formatDate = (timestamp: number) => {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return "Invalid date";

      return formatDistanceToNow(date, {
        addSuffix: true,
        includeSeconds: false,
      });
    } catch {
      return "Invalid date";
    }
  };

  return (
    <MainLayout>
      <div className="w-full min-h-screen bg-black px-12 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className={h5({ class: "font-bold text-white" })}>
              Video Projects
            </h2>
            <p className="text-white/60 text-sm mt-2">
              Create and manage your video editing projects
            </p>
          </div>
          <Button
            className="bg-[#9EFF3E] text-black rounded-full font-semibold"
            startContent={<FiPlus size={20} />}
            onPress={handleCreateNew}
            isLoading={isLoading}
          >
            New Project
          </Button>
        </div>

        {isLoading && !projects.length ? (
          <div className="flex items-center justify-center min-h-96">
            <CircularProgress
              aria-label="Loading projects"
              color="primary"
              size="lg"
            />
          </div>
        ) : projects.length === 0 ? (
          <Card className="bg-neutral-900/50 border border-neutral-800 min-h-96 flex items-center justify-center">
            <CardBody className="flex flex-col items-center justify-center gap-4">
              <div className="text-center space-y-2">
                <h3 className={b2({ class: "font-semibold text-white" })}>
                  No Projects Yet
                </h3>
                <p className="text-white/60 text-sm">
                  Create a new project to get started with video editing
                </p>
              </div>
              <Button
                className="bg-[#9EFF3E] text-black rounded-full font-semibold mt-4"
                startContent={<FiPlus size={20} />}
                onPress={handleCreateNew}
              >
                Create First Project
              </Button>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {projects.map((project) => (
              <Card
                key={project.id}
                isPressable
                className="bg-neutral-900/50 border border-neutral-800 hover:border-primary-500/50 transition-all duration-300 cursor-pointer group h-64 overflow-hidden"
                onPress={() => handleOpenProject(project.id)}
              >
                <CardBody className="relative w-full h-full p-0 overflow-hidden">
                  {project.thumbnail ? (
                    <Image
                      removeWrapper
                      alt={project.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      src={project.thumbnail}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-primary-900/20 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 mx-auto bg-primary-500/20 rounded-lg flex items-center justify-center mb-2">
                          <svg
                            className="w-6 h-6 text-primary-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                          </svg>
                        </div>
                        <p className="text-white/40 text-xs">No thumbnail</p>
                      </div>
                    </div>
                  )}

                  <CardFooter className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent flex items-end justify-between p-4 z-10">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white truncate">
                        {project.name}
                      </h3>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-white/60">
                          {formatDate(project.updatedAt)}
                        </p>
                        {project.isUntitled && (
                          <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded">
                            Untitled
                          </span>
                        )}
                      </div>
                    </div>

                    <Dropdown>
                      <DropdownTrigger>
                        <Button
                          isIconOnly
                          className="bg-black/50 hover:bg-black/80 text-white min-w-unit-10 w-10 h-10"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FiMoreVertical size={16} />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu aria-label="Project actions">
                        <DropdownItem
                          key="open"
                          textValue="Open"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenProject(project.id);
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <FiEdit2 size={16} />
                            Open
                          </div>
                        </DropdownItem>
                        <DropdownItem
                          key="delete"
                          className="text-danger"
                          color="danger"
                          textValue="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteProject(project.id);
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <FiTrash2 size={16} />
                            Delete
                          </div>
                        </DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  </CardFooter>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}