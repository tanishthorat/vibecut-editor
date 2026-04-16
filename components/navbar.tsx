"use client";

import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Button,
  Tooltip,
} from "@heroui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";
import { useNextStep } from "nextstepjs";

import { Logo } from "./logo";
import { NotificationDropdown } from "./notifications/NotificationDropdown";

import BadgeQuestionMark from "@/public/svg/badge-question-mark.svg";
import { useAuth } from "@/hooks/useAuth";
import { setWebTourActive } from "@/store/slices/projectSlice";
import { useAppDispatch } from "@/store";

export default function Navbar({
  main,
  withSearch,
  onSearch,
  searchValue = "",
}: {
  main?: boolean;
  withSearch?: boolean;
  onSearch?: (query: string) => void;
  searchValue?: string;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { startNextStep } = useNextStep();

  const handleClearSearch = () => {
    onSearch?.("");
  };

  const handleStartGuide = () => {
    dispatch(setWebTourActive(true));
    startNextStep("mainTour");
  };

  const shouldShowTourButton = () => {
    const allowedRoutes = ["/dashboard", "/profile", "/explore"];

    // Check for exact matches
    if (allowedRoutes.includes(pathname)) {
      return true;
    }

    // Check for dynamic project details route: /projects/[id]/details
    const projectDetailsPattern = /^\/projects\/[^\/]+\/details$/;

    if (projectDetailsPattern.test(pathname)) {
      return true;
    }

    return false;
  };

  return (
    <header className="flex w-full px-6 md:px-16 py-2 items-center flex-shrink-0 bg-[#14141466]">
      <div className="w-full flex items-center justify-between">
        <div className={`relative h-12 items-center ${!main && "w-full"}`}>
          {main ? (
            <Link href="/dashboard">
              <Logo className="w-[150px] h-full" />
            </Link>
          ) : (
            withSearch && (
              <Input
                className="w-full max-w-[399px] h-16 px-3 pt-1"
                endContent={
                  searchValue && (
                    <Button
                      isIconOnly
                      className="text-gray-400 hover:text-white"
                      size="sm"
                      variant="light"
                      onPress={handleClearSearch}
                    >
                      <FiX size={16} />
                    </Button>
                  )
                }
                placeholder="Search"
                startContent={<FiSearch size={16} />}
                value={searchValue}
                onChange={(e) => onSearch?.(e.target.value)}
              />
            )
          )}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {shouldShowTourButton() && (
            <Tooltip content="Take a tour" placement="bottom">
              <Button
                isIconOnly
                className="relative p-1 text-gray-400 hover:text-white transition-colors"
                variant="light"
                onPress={handleStartGuide}
              >
                <BadgeQuestionMark />
              </Button>
            </Tooltip>
          )}
          <NotificationDropdown currentCredits={user?.credits} />
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Avatar
                className="cursor-pointer"
                name={user?.name}
                size="md"
                src={user?.profile_picture || undefined}
              />
            </DropdownTrigger>

            <DropdownMenu>
              {pathname !== "/dashboard" ? (
                <DropdownItem key="dashboard" as={Link} href="/dashboard">
                  My Dashboard
                </DropdownItem>
              ) : null}
              {pathname !== "/profile" ? (
                <DropdownItem key="profile" as={Link} href="/profile">
                  My Profile
                </DropdownItem>
              ) : null}

              <DropdownItem key="logout" color="danger" onPress={logout}>
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>
    </header>
  );
}
