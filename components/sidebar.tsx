"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { FiChevronLeft, FiChevronRight, FiLogOut } from "react-icons/fi";
import { Avatar, Button, Divider, Tooltip } from "@heroui/react";
import { Link } from "@heroui/link";
import { User } from "@heroui/user";
import { SquareUserRound } from "lucide-react";

import { HomeIcon } from "./icons";

import { Logo, SmallLogo } from "@/components/logo";
import { useAuth } from "@/hooks/useAuth";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    const savedState = localStorage.getItem("sidebarCollapsed");

    return savedState ? JSON.parse(savedState) : false;
  });
  const [activeButton, setActiveButton] = useState(() => {
    if (pathname.includes("/dashboard")) return "Home";
    if (pathname.includes("/profile")) return "Profile";
    if (pathname.includes("/projects/")) return "Home";

    return "Home";
  });
  const [mounted, setMounted] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (pathname.includes("/dashboard")) {
      setActiveButton("Home");
    } else if (pathname.includes("/profile")) {
      setActiveButton("Profile");
    } else if (pathname.includes("/projects/")) {
      setActiveButton("Home");
    } else {
      setActiveButton("Home");
    }
  }, [pathname]);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
    localStorage.setItem("sidebarCollapsed", JSON.stringify(!collapsed));
  };

  const handleButtonClick = (buttonName: string) => {
    setActiveButton(buttonName);
  };

  const handleUserClick = () => {
    setUserDropdownOpen(!userDropdownOpen);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
  };

  const transitionClass = mounted
    ? "transition-all duration-300 ease-in-out"
    : "";

  return (
    <aside
      className={`text-white ${
        collapsed ? "w-[80px]" : "w-[240px]"
      } h-screen ${transitionClass} relative flex flex-col border-r border-gray-800/30`}
    >
      <div className="p-5 flex items-center justify-between relative">
        <div className={`overflow-hidden ${transitionClass}`}>
          <Link href="/dashboard">
            {!collapsed ? (
              <Logo className="text-[#9EFF3E] font-bold h-[40px] w-[172px]" />
            ) : (
              <SmallLogo className="h-[40px] w-full" />
            )}
          </Link>
        </div>

        <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 z-50">
          <Tooltip content={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <Button
              isIconOnly
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`flex items-center justify-center bg-[#141414] min-w-0 w-9 h-9 p-0 border border-gray-700 rounded-full text-white opacity-90 hover:opacity-100 hover:border-[#9EFF3E] shadow-md ${transitionClass}`}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              variant="bordered"
              onPress={toggleSidebar}
            >
              {collapsed ? (
                <FiChevronRight className="text-[#9EFF3E]" size={16} />
              ) : (
                <FiChevronLeft className="text-[#9EFF3E]" size={16} />
              )}
            </Button>
          </Tooltip>
        </div>
      </div>

      <Divider className={`w-[80%] mx-auto mb-3 ${transitionClass}`} />

      <nav className="p-3 flex-1">
        <div className={`space-y-2 ${collapsed ? "items-center" : ""}`}>
          <Link
            className={`flex items-center gap-3 ${
              collapsed ? "justify-center px-2" : "px-4"
            } py-3 text-sm font-medium w-full ${
              activeButton === "Home"
                ? "bg-[rgba(137,255,20,0.25)] text-[#9EFF3E] rounded-[36px]"
                : "hover:bg-white/5 text-white/80 hover:text-white rounded-md"
            } ${transitionClass}`}
            href="/dashboard"
            onPress={() => handleButtonClick("Home")}
          >
            <HomeIcon
              className={`min-w-6 ${activeButton === "Home" ? "text-[#9EFF3E]" : "text-white/80"}`}
            />
            {!collapsed && (
              <span
                className={`${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"} ${transitionClass} whitespace-nowrap overflow-hidden`}
              >
                Home
              </span>
            )}
          </Link>

          {/* removed just for now  */}
          {/* <Link
            className={`flex items-center gap-3 ${
              collapsed ? "justify-center px-2" : "px-4"
            } py-3 text-sm font-medium w-full ${
              activeButton === "Explore"
                ? "bg-[rgba(137,255,20,0.25)] text-[#9EFF3E] rounded-[36px]"
                : "hover:bg-white/5 text-white/80 hover:text-white rounded-md"
            } ${transitionClass}`}
            href="/dashboard"
            onPress={() => handleButtonClick("Explore")}
          >
            <ExploreIcon
              className={`min-w-6 ${activeButton === "Explore" ? "text-[#9EFF3E]" : "text-white/80"}`}
            />
            {!collapsed && (
              <span
                className={`${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"} ${transitionClass} whitespace-nowrap overflow-hidden`}
              >
                Explore
              </span>
            )}
          </Link> */}
        </div>
      </nav>

      <div className={`${transitionClass}`}>
        {!collapsed ? (
          <>
            <Divider className="w-[80%] mx-auto mb-3" />
            <div className="p-4 relative">
              <Button
                className="w-full p-0 h-auto justify-start bg-transparent hover:bg-white/5 rounded-xl group"
                variant="light"
                onPress={handleUserClick}
              >
                <User
                  avatarProps={{
                    src: user?.profile_picture || undefined,
                    name: user?.name,
                    className:
                      "border-2 border-transparent group-hover:border-[#9EFF3E] transition-colors",
                  }}
                  classNames={{
                    base: "w-full justify-start gap-3",
                    description: "text-white/70 text-sm",
                    name: "text-base font-semibold whitespace-nowrap overflow-hidden text-ellipsis",
                  }}
                  description={
                    <div className="flex items-center gap-1">
                      Welcome back <span>👋</span>
                    </div>
                  }
                  name={user?.name}
                >
                  <div className="text-lg text-[#9EFF3E] opacity-0 group-hover:opacity-100 transition-opacity ml-auto">
                    ›
                  </div>
                </User>
              </Button>

              {userDropdownOpen && (
                <div className="absolute bottom-full mb-2 left-0 right-0 bg-[#1A1A1A] border border-gray-800 rounded-lg shadow-lg z-50 mx-2.5 overflow-hidden">
                  <Link
                    className="w-full p-3 justify-start bg-transparent hover:bg-secondary-100/10 rounded-lg text-white/90 hover:text-[#9EFF3E] flex items-center"
                    href="/profile"
                  >
                    <SquareUserRound className="mr-4" size={20} />
                    Profile
                  </Link>

                  <Button
                    className="w-full p-3 justify-start bg-transparent hover:bg-[rgba(137,255,20,0.15)] text-white/90 hover:text-[#9EFF3E]"
                    startContent={<FiLogOut className="mr-2" size={20} />}
                    variant="light"
                    onPress={handleLogout}
                  >
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="w-full flex items-center justify-center pb-4 pt-2">
            <Tooltip content={user?.name} placement="right">
              <Button
                isIconOnly
                className="bg-transparent min-w-0 p-0"
                variant="light"
                onPress={handleUserClick}
              >
                <Avatar
                  className="cursor-pointer border-2 border-transparent hover:border-[#9EFF3E] transition-colors"
                  name={user?.name}
                  size="md"
                  src={user?.profile_picture || undefined}
                />
              </Button>
            </Tooltip>

            {userDropdownOpen && (
              <div className="absolute bottom-24 left-16 bg-[#1A1A1A] border border-gray-800 rounded-lg shadow-lg z-50 overflow-hidden">
                <Link
                  className="w-full p-3 justify-start bg-transparent hover:bg-secondary-100/10 rounded-lg text-white/90 hover:text-[#9EFF3E] flex items-center"
                  href="/profile"
                >
                  <SquareUserRound className="mr-4" size={20} />
                  Profile
                </Link>

                <Button
                  className="p-3 justify-start bg-transparent hover:bg-[rgba(137,255,20,0.15)] text-white/90 hover:text-[#9EFF3E]"
                  startContent={<FiLogOut className="mr-2" size={20} />}
                  variant="light"
                  onPress={handleLogout}
                >
                  Logout
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
