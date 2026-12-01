"use client";
import React, { useState, useEffect } from "react";
import { z } from "zod";
import dynamic from "next/dynamic";

// Dynamically import ReactQuill to handle SSR issues
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });
import "react-quill/dist/quill.snow.css"; // Import styles for ReactQuill
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";
import { useSchemaContext } from "@/context/SchemaContext";
import { FaArrowLeftLong } from "react-icons/fa6";
import DashBoardInput from "@/components/atoms/DashBoardInput";
import UploadImageComp from "@/components/atoms/UploadImageComp";

const AddService = ({ onClose }) => {
  const { addServiceCategory } = useServiceCategoryContext();
  const { fetchServiceSchema } =
    useSchemaContext();

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isPrimary, setIsPrimary] = useState(false)
  const [mainImage, setMainImage] = useState('');
  const [icon, setIcon] = useState('');
  const [errors, setErrors] = useState({});


  useEffect(() => {
    fetchServiceSchema();
    return () => { };
  }, []);

  // Zod validation schema
  const serviceCategorySchema = z.object({
    title: z.string().min(1, "Title is required"),
    slug: z.string().min(1, "Slug is required"),
    description: z.string().min(1, "description are required"),
    mainImage: z.string().min(1, "Main image URL is required"),
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = {
      title,
      slug,
      description,
      mainImage: mainImage,
      icon: icon,
      isPrimary: isPrimary,
    };

    console.log("fromdata>>>", formData)

    try {
      // Validate form data with Zod
      serviceCategorySchema.parse(formData);
      console.log("Validation passed");
      await addServiceCategory(formData);
      onClose();
    } catch (error) {
      // Handle errors from Zod validation
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.reduce((acc, curr) => {
          acc[curr.path[0]] = curr.message;
          return acc;
        }, {});
        setErrors(formattedErrors);
        console.log("Validation Errors: ", formattedErrors); // Log errors to see what is wrong
      } else {
        console.error("Unexpected error: ", error);
      }
    }
  };

  const handleCancel = () => {
    onclose();
  };


  return (
    <div className="rounded-md bg-white p-6">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer hover:scale-[103%]"
          onClick={onClose}
        />

        <h1 className="text-2xl font-semibold">Add Service Category</h1>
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
              <DashBoardInput
                label={"Category Title"}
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

            <div className="flex items-end gap-x-2">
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
          </div>
          {/* Photo uploads */}
          <div className="w-full relative flex flex-row gap-24">
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Image</h1>
              <UploadImageComp setImages={setMainImage} currentData={mainImage} />
            </div>
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Icon</h1>
              <UploadImageComp setImages={setIcon} currentData={icon} />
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



          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isBestSeller"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="isBestSeller" className="text-sm font-medium text-gray-700">
              Is Primary?
            </label>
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
              Add Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddService;
