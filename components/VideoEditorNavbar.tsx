"use client";

import React, { useState, useEffect } from "react";
import { Button, Input } from "@heroui/react";
import { useRouter } from "next/navigation";
import { FiEdit2, FiCheck, FiX } from "react-icons/fi";
import Link from "next/link";

import { Logo } from "./logo";

import { useVideoProject } from "@/hooks/useVideoProject";
import { b3 } from "@/components/primitives";

interface VideoEditorNavbarProps {
  projectId?: string;
  onExport?: () => void;
  onShare?: () => void;
}

export default function VideoEditorNavbar({
  projectId,
  onExport,
  onShare,
}: VideoEditorNavbarProps) {
  const { activeProject, renameCurrentProject } = useVideoProject();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [projectName, setProjectName] = useState("");

  // Update project name when activeProject changes
  useEffect(() => {
    if (activeProject) {
      setProjectName(activeProject.name || "Untitled Project");
    }
  }, [activeProject]);

  const handleStartEditing = () => {
    setIsEditing(true);
  };

  const handleSaveName = async () => {
    if (!projectName.trim()) {
      setProjectName(activeProject?.name || "Untitled Project");
      setIsEditing(false);

      return;
    }

    try {
      await renameCurrentProject(projectName.trim());
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to rename project:", error);
      // Revert to original name on error
      setProjectName(activeProject?.name || "Untitled Project");
      setIsEditing(false);
    }
  };

  const handleCancelEditing = () => {
    setProjectName(activeProject?.name || "Untitled Project");
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveName();
    } else if (e.key === "Escape") {
      handleCancelEditing();
    }
  };

  const handleBackToProjects = () => {
    router.push("/projects");
  };

  return (
    <header className="flex w-full px-20 py-3 items-center flex-shrink-0 bg-[#141414] border-b border-neutral-1000">
      <div className="w-full flex items-center justify-between">
        {/* Left Section: Logo, Back Button, and Project Name */}
        <div className="flex items-center gap-4">
          {/* Logo */}
          <Link href="/dashboard">
            <Logo className="w-[120px] h-8" />
          </Link>

          {/* Back to Projects Button */}
          {/* <Tooltip content="Back to projects">
            <Button
              isIconOnly
              className="text-gray-400 hover:text-white"
              size="sm"
              variant="light"
              onPress={handleBackToProjects}
            >
              <MoveLeft className="h-6 w-6" />
            </Button>
          </Tooltip> */}

          {/* Project Name Section */}
          <div className="flex items-center gap-2">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <Input
                  // autoFocus
                  className="w-48"
                  classNames={{
                    input: "text-white text-sm font-medium",
                    inputWrapper: "bg-[#2D2D2D] border-[#5C5C5C] h-8",
                  }}
                  placeholder="Project name"
                  size="sm"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={handleKeyPress}
                />
                <Button
                  isIconOnly
                  className="text-primary hover:text-primary-600"
                  size="sm"
                  variant="light"
                  onPress={handleSaveName}
                >
                  <FiCheck size={16} />
                </Button>
                <Button
                  isIconOnly
                  className="text-rose-500 hover:text-rose-600"
                  size="sm"
                  variant="light"
                  onPress={handleCancelEditing}
                >
                  <FiX size={16} />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1
                  className={b3({
                    class:
                      "text-white font-medium border-b rounded-sm border-primary p-1.5 px-8 bg-neutral-950",
                  })}
                >
                  {projectName}
                </h1>
                <Button
                  isIconOnly
                  className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  size="sm"
                  variant="light"
                  onPress={handleStartEditing}
                >
                  <FiEdit2 size={14} />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Center Section: Action Buttons */}
        {/* <div className="flex items-center gap-2">
          <Button
            className="bg-transparent border border-[#5C5C5C] text-white hover:bg-[#2D2D2D]"
            size="sm"
            startContent={<FiShare size={16} />}
            variant="bordered"
            onPress={onShare}
          >
            Share
          </Button>
          <Button
            className="bg-[#9333EA] text-white hover:bg-[#7C2D92]"
            size="sm"
            startContent={<FiDownload size={16} />}
            onPress={onExport}
          >
            Export
          </Button>
        </div> */}

        {/* Right Section: User Menu */}
        <div className="flex items-center gap-3">
          {/* More Options */}
          {/* <Dropdown>
            <DropdownTrigger>
              <Button
                isIconOnly
                className="text-gray-400 hover:text-white"
                size="sm"
                variant="light"
              >
                <FiMoreHorizontal size={18} />
              </Button>
            </DropdownTrigger>
            <DropdownMenu className="bg-[#2D2D2D] border border-[#5C5C5C]">
              <DropdownItem
                key="settings"
                className="text-white hover:bg-[#3D3D3D]"
              >
                Project Settings
              </DropdownItem>
              <DropdownItem
                key="duplicate"
                className="text-white hover:bg-[#3D3D3D]"
              >
                Duplicate Project
              </DropdownItem>
              <DropdownItem
                key="help"
                className="text-white hover:bg-[#3D3D3D]"
              >
                Help & Support
              </DropdownItem>
            </DropdownMenu>
          </Dropdown> */}

          {/* Notifications */}
          {/* <NotificationDropdown currentCredits={user?.credits} /> */}

          {/* User Avatar */}
          {/* <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                className="cursor-pointer"
                name={user?.name}
                size="md"
                src={user?.profile_picture || undefined}
              />
            </DropdownTrigger>

            <DropdownMenu>
              <DropdownItem key="projects" as={Link} href="/projects">
                My Dashboard
              </DropdownItem>

              <DropdownItem key="logout" color="danger" onPress={logout}>
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown> */}
        </div>
      </div>
    </header>
  );
}
