"use client";
import React, { useEffect } from "react";
import { useState } from "react";
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";
import dynamic from "next/dynamic";
import { FaArrowLeftLong } from "react-icons/fa6";
import DashBoardInput from "@/components/atoms/DashBoardInput";
import UploadImageComp from "@/components/atoms/UploadImageComp";


const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const UpdateService = ({ initialData, onClose }) => {
  const { updateCategoryService, services } = useServiceCategoryContext();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [mainImage, setMainImage] = useState("");
  const [icon, setIcon] = useState("");
  const [isPrimary, setIsPrimary] = useState(true);
  const [errors, setErrors] = useState({});



  // Find and populate the existing property data if id exists

  console.log("the initial data is ", initialData);
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setSlug(initialData.slug);
      setDescription(initialData.description);
      setMainImage(initialData.mainImage);
      setIsPrimary(initialData.isPrimary);
      setIcon(initialData.icon);
    }
  }, [initialData]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    const updatedServiceData = {
      id: initialData?._id,
      title,
      slug,
      description,
      mainImage,
      icon,
      isPrimary,
    };
    console.log("the updated service data is 1", updatedServiceData);

    try {
      await updateCategoryService(updatedServiceData);
      onClose();
    } catch (error) {
      console.error("Error updating services:", error);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const [serviceDropdown, setServiceDropdown] = useState(false);

  const handleServiceDropdownToggle = () => {
    setServiceDropdown(!serviceDropdown);
  };
  const handleServiceSelect = (value) => {
    setServiceDropdown(false);
  };

  // const filteredServices = Object.entries(initialData).filter(
  //   ([key, value]) => value.toLowerCase().includes(serviceType.toLowerCase()),
  // );

  return (
    <div className="rounded-md bg-white p-6">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer hover:scale-[103%]"
          onClick={onClose}
        />

        <h1 className="text-2xl font-semibold">Update Serivce Category</h1>
      </div>
      <div className="flex justify-center">
        <form
          onSubmit={handleSubmit}
          className="rounde w-full space-y-4 shadow-sm"
        >
          {/* Title */}

          <div className="space-y-2 rounded-md bg-white">
            <p className="text-2xl font-bold text-gray-300">Basic Info</p>
            <div>
              {" "}
              <DashBoardInput
                label={"Service Title"}
                value={title}
                onChange={setTitle}
                className="w-full rounded-md border p-3"
                placeholder={"Eg: Audit service"}
                required
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title}</p>
              )}
            </div>

            {/* Slug */}
            <div className="flex gap-x-2">
              <div className="w-1/2">
                <DashBoardInput
                  label={"Slug"}
                  value={slug}
                  onChange={setSlug}
                  className="w-full rounded-md border p-3"
                  placeholder={"audit-service"}
                  required
                />
                {errors.slug && (
                  <p className="text-sm text-red-500">{errors.slug}</p>
                )}
              </div>
            </div>

            <div className="relative flex flex-row gap-24">
              <div>
                <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Image</h1>
                <UploadImageComp currentData={mainImage} setImages={setMainImage} />
              </div>
              <div>
                <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Icon</h1>
                <UploadImageComp currentData={icon} setImages={setIcon} />
              </div>
            </div>
          </div>


          {/* Description */}
          <div className="space-y-2 rounded-md bg-white">
            <label className="block text-[18px] font-semibold text-gray-700">
              Description
            </label>
            <ReactQuill
              value={description}
              onChange={setDescription}
              className="w-full border"
              theme="snow"
              required
              style={{
                height: "250px", // Fixed height for the editor
                overflow: "auto",
              }}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description}</p>
            )}
          </div>


          {/* Submit */}

          <div className="flex items-center justify-start gap-4">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-md bg-gray-400 px-6 py-2 text-white hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-95"
            >
              Update Service
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateService;
