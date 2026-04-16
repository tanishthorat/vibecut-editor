"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { User, Save, X } from "lucide-react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Skeleton,
  Spinner,
} from "@heroui/react";
import { addToast } from "@heroui/react";
import Image from "next/image";

import { config } from "@/config";
import { useAuth } from "@/hooks/useAuth";

const UserDetailsForm = () => {
  const { user, isLoading, refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    profileImage: null as File | null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string>("");
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Initialize form data from auth context user
  useEffect(() => {
    if (user) {
      setFormData({
        username: user.name || "",
        email: user.email || "",
        firstName: user.name || user.name?.split(" ")[0] || "",
        lastName: user.name?.split(" ").slice(1).join(" ") || "",
        profileImage: null,
      });
    }
  }, [user]);

  const handleFileButtonClick = () => {
    // Clear any previous image errors when user tries to select an image
    setImageError("");
    fileInputRef.current?.click();
  };

  const uploadProfilePicture = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();

      formData.append("file", file);
      const token = Cookies.get("token") || "";

      const response = await axios.post(
        `${config.apiUrl}/api/v1/user/update-profile-picture`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 200) {
        // Update user context with new profile picture
        await refreshUser();

        addToast({
          title: "Success",
          description: "Profile picture uploaded successfully",
          color: "success",
        });

        return response.data.profile_picture_url;
      }

      return null;
    } catch (error) {
      // console.error("Error uploading profile picture:", error);
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          addToast({
            title: "Invalid File",
            description: "Invalid file type. Only image files are allowed.",
            color: "danger",
          });
          throw new Error("Invalid file type. Only image files are allowed.");
        } else if (error.response?.status === 401) {
          addToast({
            title: "Authentication Error",
            description: "Authentication required. Please log in again.",
            color: "danger",
          });
          throw new Error("Authentication required. Please log in again.");
        } else if (error.response?.status === 404) {
          addToast({
            title: "User Not Found",
            description: "User account not found.",
            color: "danger",
          });
          throw new Error("User account not found.");
        }
      }
      addToast({
        title: "Upload Failed",
        description: "Failed to upload profile picture. Please try again.",
        color: "danger",
      });
      throw new Error("Failed to upload profile picture. Please try again.");
    }
  };

  const validateForm = () => {
    let isValid = true;

    // Check if user is trying to submit without selecting a new image
    if (!formData.profileImage) {
      setImageError("Please select a profile image");
      // addToast({
      //   title: "Validation Error",
      //   description: "Please select a profile image to continue",
      //   color: "warning",
      // });
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Clear previous errors
    setImageError("");

    try {
      // Validate form before submission
      if (!validateForm()) {
        setSubmitting(false);

        return;
      }

      let profilePictureUrl = null;

      // Upload profile picture if a new one is selected
      if (formData.profileImage) {
        addToast({
          title: "Uploading",
          description: "Uploading profile picture...",
          color: "default",
        });
        profilePictureUrl = await uploadProfilePicture(formData.profileImage);

        // Reset form after successful upload
        // setFormData((prev) => ({ ...prev, profileImage: null }));
        // if (fileInputRef.current) {
        //   fileInputRef.current.value = "";
        // }

        // Update the preview to show the new uploaded image
        if (profilePictureUrl) {
          setImagePreview(profilePictureUrl);
        }
      }
    } catch (error) {
      // console.error("Error updating profile:", error);
      addToast({
        title: "Update Failed",
        description:
          error instanceof Error
            ? error.message
            : "An error occurred while updating your profile",
        color: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    // Clear any previous errors
    setImageError("");

    if (file) {
      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];

      if (!allowedTypes.includes(file.type)) {
        setImageError("Only image files (JPG, PNG, GIF, WebP) are allowed");
        addToast({
          title: "Invalid File Type",
          description: "Only image files (JPG, PNG, GIF, WebP) are allowed.",
          color: "warning",
        });

        return;
      }

      // Validate file size (1MB limit)
      const maxSize = 1 * 1024 * 1024; // 1MB

      if (file.size > maxSize) {
        setImageError("File size must be smaller than 1MB");
        addToast({
          title: "File Too Large",
          description: "Please choose an image smaller than 1MB.",
          color: "warning",
        });

        return;
      }

      const objectUrl = URL.createObjectURL(file);

      setImagePreview(objectUrl);
      setFormData((prev) => ({ ...prev, profileImage: file }));

      addToast({
        title: "Image Selected",
        description: "Profile image ready for upload",
        color: "success",
      });
    } else {
      // No file selected
      setImageError("Please select an image file");
      addToast({
        title: "No File Selected",
        description: "Please select an image file to continue",
        color: "warning",
      });
    }
  };

  const removeImage = () => {
    // Clean up the object URL if it exists
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    // Reset to original image from user context
    setImagePreview(null);
    setFormData((prev) => ({ ...prev, profileImage: null }));
    setImageError(""); // Clear any errors

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    addToast({
      title: "Image Removed",
      description: "Profile image selection has been cleared",
      color: "default",
    });
  };

  // Clean up object URLs on component unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  return (
    <div className="flex justify-center min-h-0 w-full bg-neutral-950 rounded-b-xl h-full">
      <Card className="bg-neutral-950 shadow-none h-full w-full p-3 flex flex-col">
        <CardHeader className="flex flex-col items-start flex-shrink-0">
          <h3 className="flex items-center justify-center gap-2 text-xl">
            <User className="h-full w-auto text-primary-700" />
            Personal Information
          </h3>
          <p className="text-secondary-500 text-sm">
            Update your personal details and contact information
          </p>
        </CardHeader>
        <CardBody className="flex-1 min-h-0 overflow-y-auto">
          <form
            className="space-y-4 flex flex-col h-full justify-evenly"
            onSubmit={handleSubmit}
          >
            <div className="w-full">
              <div className="space-y-2">
                <label className="text-secondary-200" htmlFor="firstName">
                  First Name *
                </label>
                {isLoading ? (
                  <Skeleton className="h-10 w-full rounded-lg" />
                ) : (
                  <Input
                    readOnly
                    required
                    className="cursor-not-allowed opacity-60"
                    id="firstName"
                    placeholder="Enter your first name"
                    value={formData.firstName}
                  />
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-secondary-200" htmlFor="email">
                Email Address *
              </label>
              {isLoading ? (
                <Skeleton className="h-10 w-full rounded-lg" />
              ) : (
                <Input
                  readOnly
                  className="cursor-not-allowed opacity-60"
                  id="email"
                  placeholder="Email address"
                  type="email"
                  value={formData.email}
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="text-secondary-200" htmlFor="profileImage">
                Profile Image (optional)
              </label>
              <div className="h-32 w-auto">
                {isLoading ? (
                  <Skeleton className="h-32 w-full rounded-md" />
                ) : imagePreview ? (
                  <div className="relative inline-block">
                    <button
                      className="absolute -top-2 -right-2 p-1 text-secondary-200 hover:text-white hover:bg-red-500/30 bg-red-500/5 rounded-full transition-all z-10"
                      type="button"
                      onClick={removeImage}
                    >
                      <X size={16} />
                    </button>
                    <Image
                      alt="Profile Preview"
                      className="w-32 h-32 object-cover rounded-full border-2 border-neutral-800"
                      height={128}
                      src={imagePreview}
                      width={128}
                    />
                  </div>
                ) : (
                  <button
                    className={`w-full flex flex-col gap-4 justify-center items-center h-full border-2 border-dashed rounded-xl text-secondary-400 cursor-pointer hover:border-primary-600 transition-colors ${
                      imageError ? "border-red-500" : "border-neutral-900"
                    }`}
                    type="button"
                    onClick={handleFileButtonClick}
                  >
                    <p>No image selected</p>
                    <div className="bg-secondary-800 py-1 px-2 rounded-lg">
                      Choose Image
                    </div>
                  </button>
                )}
              </div>

              {/* Error message display */}
              {imageError && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <X size={14} />
                  {imageError}
                </p>
              )}

              <input
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                id="profileImage"
                type="file"
                onChange={handleImageChange}
              />
            </div>

            <Button
              className="w-fit bg-primary-500/80 text-black font-semibold"
              disabled={submitting || isLoading}
              type="submit"
            >
              {submitting ? (
                <Spinner color="default" size="sm" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
};

export default UserDetailsForm;
