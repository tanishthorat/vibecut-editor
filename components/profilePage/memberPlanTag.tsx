import { ChevronRight, Crown } from "lucide-react";
import React from "react";

export default function MemberPlanTag() {
  return (
    <div className="bg-white rounded-full max-w-sm w-full flex items-center justify-between py-0.5 gap-8 px-2 my-2">
      <div className="flex items-center  gap-2">
        <div className="bg-primary-900 rounded-full p-1">
          <Crown className="text-amber-400" size={16} />
        </div>
        <div>
          <h4 className="font-medium text-base text-black">Standard Plan</h4>
        </div>
      </div>
      <div className="flex items-center cursor-pointer text-secondary-500">
        <span className="text-sm">View Benefit&apos;s</span> <ChevronRight />
      </div>
    </div>
  );
}
