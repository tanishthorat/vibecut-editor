import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import Link from "next/link";

import { SmallLogo } from "./logo";
import { PageTransition } from "./PageTransition";

import { useAuth } from "@/hooks/useAuth";
import useHeaderVisibility from "@/hooks/useHeaderVisibility";

export default function PublicNavbar({ AlwaysVisible = false }) {
  const headerVisible = useHeaderVisibility();
  const { user, logout } = useAuth();

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-gradient-to-b from-black/50 to-transparent ${
        AlwaysVisible || headerVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-20"
      }`}
    >
      <div className="py-3 px-4 sm:py-4 sm:px-6">
        <div className="relative max-w-7xl mx-auto flex justify-between items-center">
          <PageTransition direction="right" href="/">
            <div className="flex items-center">
              <SmallLogo
                className="sm:h-8 sm:w-8"
                height={28}
                style={{ fill: "#9eff3e" }}
                width={28}
              />
              <span className="text-lg sm:text-xl font-bold ml-2 text-white hidden sm:block">
                Ascension Studio
              </span>
            </div>
          </PageTransition>
          {user ? (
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
                <DropdownItem key="dashboard" as={Link} href="/dashboard">
                  My Dashboard
                </DropdownItem>
                <DropdownItem key="profile" as={Link} href="/profile">
                  My Profile
                </DropdownItem>
                <DropdownItem key="logout" color="danger" onPress={logout}>
                  Log Out
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          ) : (
            <PageTransition href="/auth/signin">
              <button className="bg-primary-500 text-black px-4 py-1.5 sm:px-6 sm:py-2 rounded-full text-xs sm:text-sm font-medium hover:bg-primary-400 transition-all shadow-[0_0_20px_rgba(137,255,20,0.3)] hover:shadow-[0_0_30px_rgba(137,255,20,0.5)]">
                Login
              </button>
            </PageTransition>
          )}
        </div>
      </div>
    </header>
  );
}
