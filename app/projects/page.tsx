"use client";

import React, { useState } from "react";
import {
  Button,
  CircularProgress,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Input,
  Divider,
} from "@heroui/react";
import { useRouter } from "next/navigation";
import {
  FiPlus,
  FiFolder,
  FiMoreVertical,
  FiChevronDown,
  FiEdit2,
  FiCheck,
  FiX,
} from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";

import { useVideoProject } from "@/hooks/useVideoProject";
import { b2, h6 } from "@/components/primitives";
import { renameVideoProject } from "@/utils/videoProjectStorage";
import RouteGuard from "@/components/RouteGuard";

export default function VideoProjectsPage() {
  const router = useRouter();
  const {
    projects,
    isLoading,
    createProjectWithName,
    openProject,
    deleteProject,
    loadProjects,
  } = useVideoProject();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  // Create project modal state
  const {
    isOpen: isCreateModalOpen,
    onOpen: onCreateModalOpen,
    onClose: onCreateModalClose,
  } = useDisclosure();
  const [newProjectName, setNewProjectName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [filterOption, setFilterOption] = useState<"all" | "recent" | "oldest">(
    "recent",
  );

  // Filter and sort projects based on selected option
  const filteredProjects = React.useMemo(() => {
    if (!projects) return [];

    const sorted = [...projects].sort((a, b) => {
      switch (filterOption) {
        case "recent":
          return b.updatedAt - a.updatedAt; // Newest first
        case "oldest":
          return a.updatedAt - b.updatedAt; // Oldest first
        case "all":
        default:
          return b.updatedAt - a.updatedAt; // Default to recent
      }
    });

    return sorted;
  }, [projects, filterOption]);

  const handleCreateNew = () => {
    // Open modal instead of creating project immediately
    setNewProjectName("");
    onCreateModalOpen();
  };

  const handleCreateProjectWithName = async () => {
    setIsCreating(true);

    try {
      // Create the project with the provided name (or "Untitled Project" if empty)
      const projectName = newProjectName.trim() || undefined;
      const newProject = await createProjectWithName(projectName);

      // Navigate to the editor with the project ID
      router.push(`/editor/${newProject.id}`);

      // Close the modal
      handleCancelCreateProject();
    } catch {
      // Handle error gracefully - project creation failed
    } finally {
      setIsCreating(false);
    }
  };

  const handleCancelCreateProject = () => {
    setNewProjectName("");
    setIsCreating(false);
    onCreateModalClose();
  };

  const handleCreateModalKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newProjectName.trim()) {
      handleCreateProjectWithName();
    } else if (e.key === "Escape") {
      handleCancelCreateProject();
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

  const handleDeleteClick = (projectId: string) => {
    setProjectToDelete(projectId);
    onOpen();
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;

    try {
      await deleteProject(projectToDelete);
      onClose();
      setProjectToDelete(null);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to delete project:", error);
    }
  };

  const handleCancelDelete = () => {
    setProjectToDelete(null);
    onClose();
  };

  const handleStartRename = (projectId: string, currentName: string) => {
    setEditingProject(projectId);
    setEditingName(currentName);
  };

  const handleSaveRename = async (projectId: string) => {
    if (!editingName.trim()) {
      handleCancelRename();

      return;
    }

    try {
      const success = renameVideoProject(projectId, editingName.trim());

      if (success) {
        loadProjects(); // Refresh the projects list
      }
      setEditingProject(null);
      setEditingName("");
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to rename project:", error);
      handleCancelRename();
    }
  };

  const handleCancelRename = () => {
    setEditingProject(null);
    setEditingName("");
  };

  const handleKeyPress = (e: React.KeyboardEvent, projectId: string) => {
    if (e.key === "Enter") {
      handleSaveRename(projectId);
    } else if (e.key === "Escape") {
      handleCancelRename();
    }
  };

  const formatDate = (timestamp: number) => {
    try {
      const date = new Date(timestamp);

      if (isNaN(date.getTime())) return "Invalid date";

      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Invalid date";
    }
  };

  return (
    <RouteGuard className="bg-neutral-950" fullScreenLoader={true}>
      <div className="w-full min-h-screen bg-neutral-950 text-white">
        {/* Welcome Section */}
        <div className="px-6 py-8 text-center">
          <h1 className={h6({ class: "text-white mb-2 font-light" })}>
            Welcome to VibeCut
          </h1>
        </div>

        {/* Content Area */}
        <div className=" flex ">
          {/* side menu */}
          <div className=" px-6 py-4 max-w-sm w-full">
            <div className="flex items-center justify-between">
              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-2 text-white">
                  <div className="w-8 h-8 flex items-center justify-center  text-xs font-bold">
                    <Image
                      alt="vibecut"
                      height={64}
                      src="/android-chrome-192x192.png"
                      width={64}
                    />
                  </div>
                  <span className="font-semibold">VibeCut</span>
                </div>
                <Divider className="" />
                <div className="flex flex-col items-stretch gap-4">
                  <Button
                    className="text-black"
                    color="primary"
                    isLoading={isLoading}
                    size="lg"
                    startContent={<FiPlus size={16} />}
                    onPress={handleCreateNew}
                  >
                    New project
                  </Button>
                  {/* <Button
                  className="border-[#5C5C5C] text-white hover:bg-[#2D2D2D] px-4 py-2 rounded-xl"
                  size="lg"
                  startContent={<FiFolderPlus size={16} />}
                  variant="bordered"
                >
                  Open project
                </Button> */}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Section */}
          <div className="mb-8 pr-48 w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-white">Recent</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-[#888]">
                  <span>Filter</span>
                  <Dropdown className="bg-neutral-900">
                    <DropdownTrigger>
                      <Button
                        className="border-[#5C5C5C] text-[#888] hover:bg-[#2D2D2D] px-2 py-1 text-xs"
                        endContent={<FiChevronDown size={14} />}
                        size="sm"
                        variant="bordered"
                      >
                        {filterOption === "recent"
                          ? "Most Recent"
                          : filterOption === "oldest"
                            ? "Oldest First"
                            : "All Projects"}
                      </Button>
                    </DropdownTrigger>
                    <DropdownMenu
                      aria-label="Filter options"
                      selectedKeys={[filterOption]}
                      selectionMode="single"
                      onAction={(key) =>
                        setFilterOption(key as "all" | "recent" | "oldest")
                      }
                    >
                      <DropdownItem
                        key="recent"
                        className="text-white hover:bg-[#3D3D3D]"
                      >
                        Most Recent
                      </DropdownItem>
                      <DropdownItem
                        key="oldest"
                        className="text-white hover:bg-[#3D3D3D]"
                      >
                        Oldest First
                      </DropdownItem>
                      <DropdownItem
                        key="all"
                        className="text-white hover:bg-[#3D3D3D]"
                      >
                        All Projects
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </div>
              </div>
            </div>

            {/* Projects Table */}
            {isLoading && !filteredProjects.length ? (
              <div className="flex items-center justify-center py-20">
                <CircularProgress color="primary" size="lg" />
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-[#888] mb-4">
                  <FiFolder className="mx-auto mb-4 opacity-50" size={64} />
                  <h3
                    className={b2({ class: "font-semibold text-white mb-2" })}
                  >
                    No Projects Yet
                  </h3>
                  <p className="text-sm text-[#888]">
                    Create a new project to get started with video editing
                  </p>
                </div>
                <Button
                  className="bg-primary text-black mt-4"
                  color="primary"
                  startContent={<FiPlus size={16} />}
                  variant="shadow"
                  onPress={handleCreateNew}
                >
                  Create First Project
                </Button>
              </div>
            ) : (
              <Table
                removeWrapper
                aria-label="Projects table"
                className="bg-transparent"
                classNames={{
                  wrapper: "bg-transparent shadow-none",
                  th: "bg-transparent text-[#888] font-normal text-xs uppercase tracking-wider border-b border-[#2D2D2D]",
                  td: "text-white border-b border-[#2D2D2D]/50 py-3",
                  tbody: "bg-transparent",
                }}
              >
                <TableHeader>
                  <TableColumn key="name" className="text-left">
                    NAME
                  </TableColumn>
                  <TableColumn key="recent" className="text-left">
                    RECENT
                  </TableColumn>
                  {/* <TableColumn key="kind" className="text-left">
                    KIND
                  </TableColumn> */}
                  <TableColumn key="actions" className="text-left w-12">
                    {""}
                  </TableColumn>
                </TableHeader>
                <TableBody>
                  {filteredProjects.map((project, index) => (
                    <TableRow
                      key={`${project.id}-${index}`}
                      className="hover:bg-[#2D2D2D]/30 cursor-pointer transition-colors"
                      onClick={() => handleOpenProject(project.id)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 invert hue-rotate-180 rounded flex items-center justify-center">
                            <Image
                              alt="vibecut"
                              height={32}
                              src="/android-chrome-192x192.png"
                              width={32}
                            />
                          </div>
                          {editingProject === project.id ? (
                            <div className="flex items-center gap-2">
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") handleCancelRename();
                                }}
                              >
                                <Input
                                  className="w-48"
                                  classNames={{
                                    input: "text-white text-sm",
                                    inputWrapper:
                                      "bg-[#2D2D2D] border-[#5C5C5C] h-8",
                                  }}
                                  size="sm"
                                  value={editingName}
                                  onChange={(e) =>
                                    setEditingName(e.target.value)
                                  }
                                  onKeyDown={(e) =>
                                    handleKeyPress(e, project.id)
                                  }
                                />
                              </div>
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter")
                                    handleSaveRename(project.id);
                                }}
                              >
                                <Button
                                  isIconOnly
                                  className="text-green-400 hover:text-green-300"
                                  size="sm"
                                  variant="light"
                                  onPress={() => handleSaveRename(project.id)}
                                >
                                  <FiCheck size={14} />
                                </Button>
                              </div>
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") handleCancelRename();
                                }}
                              >
                                <Button
                                  isIconOnly
                                  className="text-red-400 hover:text-red-300"
                                  size="sm"
                                  variant="light"
                                  onPress={handleCancelRename}
                                >
                                  <FiX size={14} />
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 group">
                              <span className="text-white text-sm">
                                {project.name || "Untitled Project"}
                              </span>
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter")
                                    handleStartRename(
                                      project.id,
                                      project.name || "Untitled Project",
                                    );
                                }}
                              >
                                <Button
                                  isIconOnly
                                  className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                  size="sm"
                                  variant="light"
                                  onPress={() =>
                                    handleStartRename(
                                      project.id,
                                      project.name || "Untitled Project",
                                    )
                                  }
                                >
                                  <FiEdit2 size={12} />
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-[#888] text-sm">
                          {formatDate(project.updatedAt)}
                        </span>
                      </TableCell>
                      {/* <TableCell>
                        <span className="text-[#888] text-sm">AEP</span>
                      </TableCell> */}
                      <TableCell>
                        <Dropdown className="bg-neutral-900">
                          <DropdownTrigger>
                            <Button
                              isIconOnly
                              className="text-[#888] hover:text-white"
                              size="sm"
                              variant="light"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <FiMoreVertical size={16} />
                            </Button>
                          </DropdownTrigger>
                          <DropdownMenu
                            aria-label="Project actions"
                            onAction={(key) => {
                              if (key === "open") {
                                handleOpenProject(project.id);
                              } else if (key === "rename") {
                                handleStartRename(
                                  project.id,
                                  project.name || "Untitled Project",
                                );
                              } else if (key === "delete") {
                                handleDeleteClick(project.id);
                              }
                            }}
                          >
                            <DropdownItem
                              key="open"
                              className="text-white hover:bg-[#3D3D3D]"
                            >
                              Open Project
                            </DropdownItem>
                            <DropdownItem
                              key="rename"
                              className="text-white hover:bg-[#3D3D3D]"
                            >
                              Rename
                            </DropdownItem>
                            <DropdownItem
                              key="delete"
                              className="text-danger"
                              color="danger"
                            >
                              Delete
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal isOpen={isOpen} placement="center" onClose={handleCancelDelete}>
          <ModalContent>
            <ModalHeader className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold">Confirm Delete</h3>
            </ModalHeader>
            <ModalBody>
              <p className="text-sm text-gray-600">
                Are you sure you want to delete this project? This action cannot
                be undone.
              </p>
            </ModalBody>
            <ModalFooter>
              <Button
                color="default"
                variant="light"
                onPress={handleCancelDelete}
              >
                Cancel
              </Button>
              <Button color="danger" onPress={handleConfirmDelete}>
                Delete
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

        {/* Create New Project Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          placement="center"
          onClose={handleCancelCreateProject}
        >
          <ModalContent>
            <ModalHeader className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold">Create New Project</h3>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-4">
                <p className="text-sm text-white">
                  Enter a name for your project:
                </p>

                {/* Project Name Input */}
                <Input
                  className="w-full"
                  classNames={{
                    input: "text-sm",
                    inputWrapper: "border-gray-300",
                  }}
                  label="Project Name"
                  placeholder="My Awesome Video Project"
                  size="lg"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyDown={handleCreateModalKeyPress}
                />

                {/* Project Details Info */}
                {/* <div className=" p-4 rounded-lg">
                  <h4 className="font-medium mb-2 text-white/80">
                    Project Details:
                  </h4>
                  <ul className="text-sm text-white/60 space-y-1">
                    <li>• Resolution: 1920x1080 (Full HD)</li>
                    <li>• Frame Rate: 30 FPS</li>
                    <li>• Format: MP4</li>
                    <li>• Duration: Unlimited</li>
                    <li>• Audio: Supported</li>
                  </ul>
                </div> */}
              </div>
            </ModalBody>
            <ModalFooter>
              <Button
                color="default"
                variant="light"
                onPress={handleCancelCreateProject}
              >
                Cancel
              </Button>
              <Button
                className="bg-primary text-black"
                isDisabled={!newProjectName.trim()}
                isLoading={isCreating}
                onPress={handleCreateProjectWithName}
              >
                Create Project
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </div>
    </RouteGuard>
  );
}
