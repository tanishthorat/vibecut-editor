"use client";
import { MoveLeft, Type } from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";
import { Tooltip } from "@heroui/react";

import { useAppDispatch, useAppSelector } from "@/store";
import { setCurrentTool } from "@/store/slices/editingSlice";
import { ToolType } from "@/types/remotionType";
import MediaIcon from "@/public/svg/mediaIcon.svg";
import EditControlIcon from "@/public/svg/edit-control.svg";

export default function ToolPanel() {
  const dispatch = useAppDispatch();
  const currentTool = useAppSelector((state) => state.editing.currentTool);
  const router = useRouter();

  const handleToolSelect = (tool: ToolType) => {
    dispatch(setCurrentTool(tool));
  };

  return (
    <div className="bg-[#141414] flex flex-col w-20 h-[calc(100vh-60px)] justify-between select-none">
      <div className="flex flex-col items-center">
        <Tooltip content="Exit Editor" placement="right">
          <button
            className={`w-full py-3 px-4 flex flex-col items-center gap-2 text-xs cursor-pointer transition-colors duration-200 ${
              currentTool === "default"
                ? "text-primary bg-black"
                : "hover:bg-rose-700"
            }`}
            onClick={() => router.back()}
          >
            <MoveLeft className="h-6 w-6" />
            Exit
          </button>
        </Tooltip>
        <button
          className={`w-full py-3 px-4 flex flex-col items-center gap-2 text-xs cursor-pointer transition-colors duration-200 ${
            currentTool === "media"
              ? "text-primary bg-black"
              : "hover:bg-neutral-800"
          }`}
          onClick={() => handleToolSelect("media")}
        >
          <MediaIcon alt="media-icon" className="scale-125" />

          <h6>Media</h6>
        </button>
        <button
          className={`w-full py-3 px-4 flex flex-col items-center gap-2 text-xs cursor-pointer transition-colors duration-200 ${
            currentTool === "controls"
              ? "text-primary bg-black"
              : "hover:bg-neutral-800"
          }`}
          onClick={() => handleToolSelect("controls")}
        >
          <EditControlIcon className="text-white h-7" />
          <h6>Controls</h6>
        </button>

        <button
          className={`w-full py-3 px-4 flex flex-col items-center gap-2 text-xs cursor-pointer transition-colors duration-200 ${
            currentTool === "text"
              ? "text-primary bg-black"
              : "hover:bg-neutral-800"
          }`}
          onClick={() => handleToolSelect("text")}
        >
          <Type className="h-6 w-6" />
          <h6>Text</h6>
        </button>
      </div>
      {/* <div className="h-12 p-1 aspect-square flex flex-col items-center justify-center bg-black rounded-full mb-2 mx-2">
        <MessageCircleWarning className="h-6 w-6" />
      </div> */}
    </div>
  );
}
