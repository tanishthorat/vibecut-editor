import {
  Accordion,
  AccordionItem,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Divider,
  Spinner,
} from "@heroui/react";
import React, { useState } from "react";
import { AlertCircleIcon } from "lucide-react";

import { GridViewIcon, ListViewIcon } from "../icons";
import { b2, b3, h7 } from "../primitives";

import { colors } from "@/config/colors";
import Scene from "@/models/scene";

export default function CardList({
  headerBtn,
  isLoadingScript,
  setSelectedScene,
  scenes,
  selectedScene,
  cardTitle = "Scene List",
  sceneChangesMap = new Map(),
  id,
  showVideoStatus = false,
  videoProgress,
  sceneErrors,
}: {
  headerBtn?: React.ReactNode;
  isLoadingScript: boolean;
  setSelectedScene: (scene: Scene) => void;
  scenes: Scene[] | undefined;
  selectedScene: Scene | null;
  cardTitle?: string;
  sceneChangesMap?: Map<number, boolean>;
  id?: string;
  showVideoStatus?: boolean;
  videoProgress?: { [sceneId: string]: number };
  sceneErrors?: { [sceneId: string]: string };
}) {
  const [currentView, setCurrentView] = useState("List");

  const getSceneCardClasses = (scene: Scene) => {
    const isSelected = selectedScene?.scene_number === scene.scene_number;
    const hasChanges = sceneChangesMap.has(scene.scene_number);

    let baseClasses =
      "w-full p-2 cursor-pointer transition-all duration-200 h-fit";

    if (isSelected) {
      // Selected scene styling
      return `${baseClasses} border border-primary-100 border-opacity-50 bg-[#141414]`;
    } else if (hasChanges) {
      // Scene with changes but not selected
      return `${baseClasses} border border-yellow-500 border-opacity-30 bg-yellow-500/5`;
    } else {
      // Normal scene
      return `${baseClasses} bg-transparent`;
    }
  };

  const getAccordionItemClasses = (scene: Scene) => {
    const isSelected = selectedScene?.scene_number === scene.scene_number;
    const hasChanges = sceneChangesMap.has(scene.scene_number);

    if (isSelected) {
      return "border border-primary-100 border-opacity-50 bg-[#141414]";
    } else if (hasChanges) {
      return "border border-yellow-500 border-opacity-30 bg-yellow-500/5";
    } else {
      return "bg-black border border-primary-100 border-opacity-10";
    }
  };

  return (
    <Card
      className="w-full min-h-[70vh] h-full max-h-96 border border-white border-opacity-25 bg-black rounded-[36px] p-2 lg:p-8 flex flex-col gap-4"
      id={id}
    >
      <CardHeader className="w-full flex-col lg:flex-row gap-2 items-start lg:items-center lg:justify-between flex-shrink-0">
        <h6
          className={h7({
            class: "text-white font-semibold text-xl text-nowrap",
          })}
        >
          {cardTitle}
        </h6>
        <div className="flex flex-row justify-between lg:justify-end w-full gap-2">
          {headerBtn && headerBtn}
          <div className="flex flex-row gap-2">
            {" "}
            <Button
              isIconOnly
              className="border-none"
              variant="bordered"
              onPress={() => setCurrentView("List")}
            >
              <ListViewIcon
                color={currentView === "List" ? colors.primary[400] : "white"}
                size={24}
              />
            </Button>
            <Button
              isIconOnly
              className="border-none"
              variant="bordered"
              onPress={() => setCurrentView("Grid")}
            >
              <GridViewIcon
                color={currentView === "Grid" ? colors.primary[400] : "white"}
                size={24}
              />
            </Button>
          </div>
        </div>
      </CardHeader>
      <Divider className="bg-white bg-opacity-25 flex-shrink-0" />
      <CardBody
        className={`w-full overflow-y-auto flex-1 custom-scrollbar ${
          currentView === "Grid"
            ? "grid grid-cols-1 xl:grid-cols-2 gap-4 auto-rows-max"
            : "flex flex-col gap-4"
        }`}
      >
        {!scenes || isLoadingScript ? (
          <>
            <div className="mx-auto pt-8 flex items-center justify-center h-full min-h-[30vh]">
              <Spinner color="primary" size="md" />
            </div>
          </>
        ) : currentView === "Grid" ? (
          scenes.map((scene) => (
            <Card
              key={scene.scene_number}
              isPressable
              className={getSceneCardClasses(scene)}
              onPress={() => setSelectedScene(scene)}
            >
              {showVideoStatus && scene.video_url && (
                <Chip
                  className="absolute right-4 top-4"
                  color="primary"
                  size="sm"
                  variant="dot"
                >
                  Done
                </Chip>
              )}
              {sceneErrors?.[scene.id] &&
                sceneErrors[scene.id] !== "cancelled" && (
                  <Chip
                    className="absolute right-4 top-4"
                    color="danger"
                    size="sm"
                    variant="dot"
                  >
                    Failed
                  </Chip>
                )}
              {scene.isgeneratingVideo &&
                !sceneErrors?.[scene.id] &&
                videoProgress?.[scene.id] !== undefined && (
                  <Chip
                    className="absolute right-4 top-4"
                    color="default"
                    size="sm"
                    variant="dot"
                  >
                    Generating
                  </Chip>
                )}
              {scene.isgeneratingVideo &&
                !sceneErrors?.[scene.id] &&
                videoProgress?.[scene.id] === undefined && (
                  <Chip
                    className="absolute right-4 top-4"
                    color="warning"
                    size="sm"
                    variant="dot"
                  >
                    Queued
                  </Chip>
                )}
              <CardBody className="flex flex-col gap-4">
                <div className="flex flex-col items-start gap-2">
                  <div className="flex items-center w-full justify-between gap-2">
                    <h3 className={b3({ class: "text-white" })}>
                      Scene {scene.scene_number}
                    </h3>
                    {sceneChangesMap.has(scene.scene_number) && (
                      <Chip
                        className=""
                        color="warning"
                        size="sm"
                        startContent={<AlertCircleIcon size={16} />}
                        variant="solid"
                      >
                        Unsaved
                      </Chip>
                    )}
                    {/* {scene.video_url&&} */}
                  </div>
                  <span
                    className={b2({
                      class: "text-white font-semibold",
                    })}
                  >
                    {scene.title}
                  </span>
                  <p
                    className={b3({
                      class: "text-[#E4E4E4] text-wrap line-clamp-3",
                    })}
                  >
                    {scene.description?.length > 100
                      ? scene.description.slice(0, 100) + "..."
                      : scene.description}
                  </p>
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          // List view - show as accordion
          <Accordion className="p-0" variant="splitted">
            {scenes.map((scene) => (
              <AccordionItem
                key={scene.scene_number}
                aria-label={`Scene ${scene.scene_number}`}
                classNames={{
                  base: getAccordionItemClasses(scene),
                }}
                title={
                  <div className="flex items-center justify-between gap-2">
                    <span>Scene {scene.scene_number}</span>
                    {showVideoStatus && scene.video_url && (
                      <Chip
                        className=""
                        color="primary"
                        size="sm"
                        variant="dot"
                      >
                        Done
                      </Chip>
                    )}
                    {showVideoStatus &&
                      sceneErrors?.[scene.id] &&
                      sceneErrors[scene.id] !== "cancelled" && (
                        <Chip
                          className=""
                          color="danger"
                          size="sm"
                          variant="dot"
                        >
                          Failed
                        </Chip>
                      )}
                    {showVideoStatus &&
                      scene.isgeneratingVideo &&
                      !sceneErrors?.[scene.id] &&
                      videoProgress?.[scene.id] !== undefined && (
                        <Chip
                          className=""
                          color="default"
                          size="sm"
                          variant="dot"
                        >
                          Generating
                        </Chip>
                      )}
                    {showVideoStatus &&
                      scene.isgeneratingVideo &&
                      !sceneErrors?.[scene.id] &&
                      videoProgress?.[scene.id] === undefined && (
                        <Chip
                          className=""
                          color="warning"
                          size="sm"
                          variant="dot"
                        >
                          Queued
                        </Chip>
                      )}

                    {sceneChangesMap.has(scene.scene_number) && (
                      <Chip
                        className=""
                        color="warning"
                        size="sm"
                        startContent={<AlertCircleIcon size={16} />}
                        variant="solid"
                      >
                        Unsaved
                      </Chip>
                    )}
                  </div>
                }
                onPress={() => setSelectedScene(scene)}
              >
                <Card className="bg-transparent border-none shadow-none p-0 rounded-none">
                  <CardBody className="flex flex-row items-center gap-4 shadow-none border-none p-0 rounded-none">
                    <div className="flex flex-col items-start gap-1 w-full mb-3">
                      <span
                        className={b2({
                          class: "text-white font-semibold uppercase",
                        })}
                      >
                        {scene.title}
                      </span>
                      <p
                        className={b3({
                          class: "text-[#E4E4E4] text-wrap truncate",
                        })}
                      >
                        {scene.description?.length < 215
                          ? scene.description
                          : scene.description?.slice(0, 215) + "..."}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardBody>
    </Card>
  );
}
