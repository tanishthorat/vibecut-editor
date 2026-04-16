import { Avatar, Card, CardHeader, Skeleton } from "@heroui/react";
import { Mail } from "lucide-react";
import React, { useEffect } from "react";

// import MemberPlanTag from "./memberPlanTag";
import CreditView from "./creditView";

import { useAuth } from "@/hooks/useAuth";

export default function ProfileCard() {
  const { user, isLoading } = useAuth();

  useEffect(() => {}, [user]);

  // Helper function to get user initials for fallback
  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <section className="flex justify-center px-6 mt-3">
        <div className="w-full">
          <Card className="bg-neutral-950 rounded-2xl shadow-lg border-0">
            <div className="text-white flex justify-between px-8 py-6">
              <div className="flex items-center text-left space-x-4">
                <Skeleton className="w-16 h-16 rounded-full" />
                <div className="mt-2">
                  <Skeleton className="h-6 w-32 rounded-sm mb-2" />
                  <Skeleton className="h-4 w-48 rounded-sm" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="flex justify-center px-6 mt-3">
      <div className="w-full flex justify-between gap-4 flex-col xl:flex-row">
        <Card className="bg-neutral-950 rounded-2xl shadow-lg border-0 w-full h-full flex items-center justify-center">
          <CardHeader className="text-white flex justify-between px-8 py-6">
            <div className="flex items-center text-left space-x-4">
              {user?.profile_picture ? (
                <Avatar
                  isBordered
                  className="w-16 h-16"
                  color="default"
                  src={user.profile_picture}
                />
              ) : (
                <div className="w-16 h-16 bg-primary-500 text-black/80 flex items-center justify-center rounded-full text-2xl font-semibold border-2 border-primary">
                  {user?.name ? getUserInitials(user.name) : "U"}
                </div>
              )}
              <div className="mt-2">
                <h2 className="text-2xl">{user?.name || "User"}</h2>
                <div className="flex flex-col items-start gap-1 text-sm text-secondary-500">
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {user?.email || "No email provided"}
                  </div>
                  {/* <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Member since {new Date().toLocaleDateString()}
                  </div> */}
                </div>
              </div>
            </div>
            {/* <MemberPlanTag /> */}
            {/* <div className="flex justify-center">
              <CreditCard />
            </div> */}
          </CardHeader>
        </Card>
        <CreditView />
      </div>
    </section>
  );
}
