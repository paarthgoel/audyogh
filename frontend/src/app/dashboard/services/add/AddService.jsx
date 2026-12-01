"use client";
import React, {  useState, useEffect } from "react";
import {  z } from "zod"; 
import dynamic from "next/dynamic";


// Dynamically import ReactQuill to handle SSR issues
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });
import "react-quill/dist/quill.snow.css"; // Import styles for ReactQuill
import { useServicesContext } from "@/context/ServicesContext";
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";
import { useSchemaContext } from "@/context/SchemaContext";
import { FaArrowLeftLong } from "react-icons/fa6";
import DashBoardInput from "@/components/atoms/DashBoardInput";
import Image from "next/image";
import UploadImageComp from "@/components/atoms/UploadImageComp";

const AddService = ({ onClose }) => {
  const { addService } = useServicesContext();
  const { serviceCategory, fetchServiceCategory } = useServiceCategoryContext();
  const {  fetchServiceSchema} =
    useSchemaContext();
  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [mainImage, setMainImage] = useState("");
  const [schemasFields, setSchemasFields] = React.useState({});
  const [serviceCategorys, setServiceCategorys] = useState("");
  const [isReadyToPublish, setIsReadyToPublish] = useState(true);
  const [errors, setErrors] = useState({});
  const [serviceDropdown, setServiceDropdown] = useState(false);
  

  useEffect(() => {
    fetchServiceSchema();
    fetchServiceCategory();
    return () => {};
  }, []);

  // Zod validation schema
  const serviceSchema = z.object({
    title: z.string().min(1, "Title is required"),
    slug: z.string().min(1, "Slug is required"),
    description: z.string().min(1, "description are required"),
    mainImage: z.string().min(1, "Main image URL is required"),
    serviceCategorys: z.string().optional(),
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("this is schema ", schemasFields);

    const formData = {
      title,
      slug,
      description,
      mainImage,
      serviceCategory:serviceCategorys?._id,
      isReadyToPublish,
      details: {},
    };

    
    console.log('formdaata>>>>>>>',formData)

    try {
      // Validate form data with Zod
      serviceSchema.parse(formData);
      console.log("Validation passed");


      // const newService = {
      //   title,
      //   slug,
      //   description,
      //   mainImage,
      //   isReadyToPublish,
      //   serviceCategory:serviceCategory?._id,
      //   details: {},
      // };

      await addService(formData);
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
  const handleSchemaChange = (field, value) => {
    setSchemasFields((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleServiceDropdownToggle = () => {
    setServiceDropdown(!serviceDropdown);
  };
  const handleServiceSelect = (value) => {
    setServiceCategorys(value);
    setServiceDropdown(false);
  };

  // const servicess = Object.entries(ServicesEnums).filter(
  //   ([key, value]) => value.toLowerCase().includes(serviceCategory.toLowerCase()),
  // );

  console.log('service category>>>>',serviceCategory)



  return (
    <div className="rounded-md bg-white p-6">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer hover:scale-[103%]"
          onClick={onClose}
        />

        <h1 className="text-2xl font-semibold">Add Service</h1>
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
          </div>

          <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Logo</h1>
              <UploadImageComp setImages={setMainImage} />
            </div>

          <div className="space-y-2 rounded-md bg-white">
            <p className="text-2xl font-bold text-gray-300">Category</p>

            <div>
              <label className="block text-[18px] font-semibold text-gray-700">
                Service Category
              </label>
              <div
                onClick={handleServiceDropdownToggle}
                className="flex cursor-pointer items-center justify-between rounded-md border bg-white p-3 text-gray-700"
              >
                <input
                  type="text"
                  value={serviceCategorys?.title}
                  onChange={(e) => setServiceCategorys(e.target.value)}
                  placeholder="Search services..."
                  className="w-full text-gray-700 outline-none"
                />
                <div className="relative h-5 w-5">
                  <Image
                    src={"/Arrow-down-simple.svg"}
                    fill
                    alt="arrow down simple"
                  />
                </div>
              </div>
              {serviceDropdown && (
                <div className="left-0 top-full z-20 mt-2 w-full flex-col gap-2 rounded-lg bg-white p-4 shadow-[0_0_5px_rgba(0,0,0,0.2)] xl:flex">
                  {serviceCategory?.serviceCategories?.length === 0 ? (
                    <div className="text-gray-500">No services found</div>
                  ) : (
                    serviceCategory?.serviceCategories?.map((service,index) => (
                      <div
                        key={service?._id}
                        onClick={() => handleServiceSelect(service)}
                        className="cursor-pointer font-bold text-black transition-all duration-300 ease-in-out hover:scale-[101%]"
                      >
                     {service?.title}
                      </div>
                    ))
                  )}
                </div>
              )}
              {errors?.subCategory && (
                <p className="text-sm text-red-500">{errors.subCategory}</p>
              )}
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
            checked={isReadyToPublish}
            onChange={(e) => setIsReadyToPublish(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="isBestSeller" className="text-sm font-medium text-gray-700">
            Is Ready To Publish?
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
              Add Service
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddService;
