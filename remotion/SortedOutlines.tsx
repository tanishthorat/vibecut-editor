import type { Item } from "@/types/remotionType";

import React from "react";

import { SelectionOutline } from "./SelectionOutline";

const displaySelectedItemOnTop = (
  items: Item[],
  selectedItem: string | null,
): Item[] => {
  const selected = items.find((item) => item.id === selectedItem);
  const others = items.filter((item) => item.id !== selectedItem);

  return selected ? [...others, selected] : items;
};

export const SortedOutlines: React.FC<{
  items: Item[];
  selectedItem: string | null;
  changeItem: (itemId: string, updater: (item: Item) => Item) => void;
  setSelectedItem: React.Dispatch<React.SetStateAction<string | null>>;
  isTextEditing?: boolean;
  setIsTextEditing?: (isTextEditing: boolean) => void;
}> = ({
  items,
  selectedItem,
  changeItem,
  setSelectedItem,
  isTextEditing,
  setIsTextEditing,
}) => {
  const sortedItems = displaySelectedItemOnTop(items, selectedItem);

  return (
    <>
      {sortedItems.map((item) => (
        <SelectionOutline
          key={item.id}
          changeItem={changeItem}
          isDragging={item.isDragging || false}
          isTextEditing={isTextEditing}
          item={item}
          selectedItem={selectedItem}
          setIsTextEditing={setIsTextEditing}
          setSelectedItem={setSelectedItem}
        />
      ))}
    </>
  );
};
