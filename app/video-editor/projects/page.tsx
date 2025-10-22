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
} from "@heroui/react";
import { useRouter } from "next/navigation";
import {
  FiPlus,
  FiFolder,
  FiFolderPlus,
  FiMoreVertical,
  FiChevronDown,
} from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";

import { useVideoProject } from "@/hooks/useVideoProject";
import { b2, h3 } from "@/components/primitives";
import Navbar from "@/components/navbar";

export default function VideoProjectsPage() {
  const router = useRouter();
  const { projects, isLoading, createNewProject, openProject, deleteProject } =
    useVideoProject();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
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
    <div className="w-full min-h-screen bg-[#1E1E1E] text-white">
      <div className="z-10 bg-[#141414]">
        <Navbar main={true} />
      </div>
      {/* Header */}
      <div className="border-b border-[#2D2D2D] px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[#5C9EFF]">
              <div className="w-6 h-6 bg-[#5C9EFF] rounded flex items-center justify-center text-white text-sm font-bold">
                Ae
              </div>
              <span className="font-semibold">After Effects</span>
            </div>
            <div className="flex items-center gap-4">
              <Button
                className="bg-[#5C9EFF] text-white hover:bg-[#4A8EEF] px-4 py-2 rounded"
                isLoading={isLoading}
                size="sm"
                startContent={<FiPlus size={16} />}
                onPress={handleCreateNew}
              >
                New project
              </Button>
              <Button
                className="border-[#5C5C5C] text-white hover:bg-[#2D2D2D] px-4 py-2 rounded"
                size="sm"
                startContent={<FiFolderPlus size={16} />}
                variant="bordered"
              >
                Open project
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="px-6 py-8 text-center">
        <h1 className={h3({ class: "text-white mb-2 font-light" })}>
          Welcome to After Effects
        </h1>
      </div>

      {/* Content Area */}
      <div className="px-6">
        {/* Recent Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-white">Recent</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-[#888]">
                <span>Filter</span>
                <Button
                  className="border-[#5C5C5C] text-[#888] hover:bg-[#2D2D2D] px-2 py-1 text-xs"
                  endContent={<FiChevronDown size={14} />}
                  size="sm"
                  variant="bordered"
                >
                  Filter Recent Files
                </Button>
              </div>
            </div>
          </div>

          {/* Projects Table */}
          {isLoading && !projects.length ? (
            <div className="flex items-center justify-center py-20">
              <CircularProgress color="primary" size="lg" />
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-[#888] mb-4">
                <FiFolder className="mx-auto mb-4 opacity-50" size={64} />
                <h3 className={b2({ class: "font-semibold text-white mb-2" })}>
                  No Projects Yet
                </h3>
                <p className="text-sm text-[#888]">
                  Create a new project to get started with video editing
                </p>
              </div>
              <Button
                className="bg-[#5C9EFF] text-white hover:bg-[#4A8EEF] mt-4"
                startContent={<FiPlus size={16} />}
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
                <TableColumn key="kind" className="text-left">
                  KIND
                </TableColumn>
                <TableColumn key="actions" className="text-left w-12">
                  {""}
                </TableColumn>
              </TableHeader>
              <TableBody>
                {projects.map((project, index) => (
                  <TableRow
                    key={`${project.id}-${index}`}
                    className="hover:bg-[#2D2D2D]/30 cursor-pointer transition-colors"
                    onClick={() => handleOpenProject(project.id)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#5C9EFF]/20 rounded flex items-center justify-center">
                          <span className="text-[#5C9EFF] text-xs font-bold">
                            AEP
                          </span>
                        </div>
                        <span className="text-white text-sm">
                          {project.name || "Untitled Project"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-[#888] text-sm">
                        {formatDate(project.updatedAt)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-[#888] text-sm">AEP</span>
                    </TableCell>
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
                            key="delete"
                            className="text-red-400 hover:bg-[#3D3D3D]"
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
    </div>
  );
}
