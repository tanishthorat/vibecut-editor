import { createAsyncThunk } from "@reduxjs/toolkit";
import Cookies from "js-cookie";

import { setCharacterLoading } from "../slices/projectSlice";

import axios from "@/utils/axiosInterceptor";
import { config } from "@/config";
import Character from "@/models/character";
import { ProjectType } from "@/models/project";

export const generateCharacterImage = createAsyncThunk(
  "project/generateCharacterImage",
  async (
    {
      character,
      scriptId,
    }: {
      character: Character;
      scriptId: string;
    },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      dispatch(
        setCharacterLoading({ characterId: character.id, loading: true }),
      );

      // Generate prompt
      const promptResponse = await axios.post(
        `${config.apiUrl}/api/v1/trailer/character/generate-prompt`,
        {
          name: character.name,
          description: character.description,
          role: character.role || "Supporting Character",
          trailer_id: scriptId,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (promptResponse.status === 200 && promptResponse.data.prompt) {
        // Generate image
        const imageResponse = await axios.post(
          `${config.apiUrl}/api/v1/trailer/character/generate-image`,
          {
            character_name: character.name,
            prompt: promptResponse.data.prompt,
            trailer_id: scriptId,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (imageResponse.status === 200 && imageResponse.data.image_url) {
          const updatedCharacter: Character = {
            ...character,
            image_url: imageResponse.data.image_url,
            isLoading: false,
          };

          // dispatch(updateCharacter(updatedCharacter));

          return updatedCharacter;
        }
      }

      throw new Error("Failed to generate character image");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to generate character image";

      return rejectWithValue(errorMessage);
    }
  },
);

export const uploadCharacterImage = createAsyncThunk(
  "project/uploadCharacterImage",
  async (
    {
      character,
      scriptId,
      file,
      projectType,
    }: {
      character: Character;
      scriptId: string;
      file: File;
      projectType: ProjectType;
    },
    { rejectWithValue, dispatch, getState },
  ) => {
    try {
      const token = Cookies.get("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const characterName = character.name;

      if (character) {
        dispatch(
          setCharacterLoading({ characterId: character.id, loading: true }),
        );
      }

      // FIXED: Create FormData with correct field names according to API docs
      const formData = new FormData();

      formData.append("file", file);
      if (projectType === "TRAILER") {
        formData.append("trailer_id", scriptId);
      } else {
        formData.append("shortfilm_id", scriptId);
      }
      formData.append("character_name", characterName); // Added character_name

      const endpoint =
        projectType === "TRAILER"
          ? `${config.apiUrl}/api/v1/trailer/character/upload-image`
          : `${config.apiUrl}/api/v1/shortfilm/character/upload-image`;
      const response = await axios.post(endpoint, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // FIXED: Update the character in Redux state after successful upload
      if (response.data.image_url && character) {
        const updatedCharacter: Character = {
          ...character,
          image_url: response.data.image_url,
          isLoading: false,
        };

        return updatedCharacter;
      }

      throw new Error("Failed to upload character image");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        "Failed to upload character image";

      return rejectWithValue(errorMessage);
    }
  },
);
