"use client";
import React, { useEffect } from "react";
import { useState } from "react";
import { useServicesContext } from "@/context/ServicesContext";
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";
import { useSchemaContext } from "@/context/SchemaContext";
import dynamic from "next/dynamic";
import { FaArrowLeftLong } from "react-icons/fa6";
import Image from "next/image";
import UploadImageComp from "@/components/atoms/UploadImageComp";
const DashBoardInput = dynamic(() => import("@/components/atoms/DashBoardInput"));

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const UpdateService = ({ initialData, onClose }) => {
  const { updateService } = useServicesContext();
  const { fetchServiceSchema } =
    useSchemaContext();
      const { serviceCategory, fetchServiceCategory } = useServiceCategoryContext();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [mainImage, setMainImage] = useState("");
  const [schemasFields, setSchemasFields] = React.useState({});
  const [serviceType, setServiceType] = useState("");
    const [serviceCategorys, setServiceCategorys] = useState("");
  const [errors, setErrors] = useState({});

  const [serviceSearchTerm, setServiceSearchTerm] = useState("");


  // Find and populate the existing property data if id exists

  console.log("the initial data is ", initialData);
  useEffect(() => {
    fetchServiceSchema();
    fetchServiceCategory();
    if (initialData) {
      setTitle(initialData.title);
      setSlug(initialData.slug);
      setDescription(initialData.description);
      setMainImage(initialData.mainImage);
      setSchemasFields(initialData.details);
      setServiceSearchTerm(initialData.serviceType);
      setServiceCategorys(initialData.serviceCategory)
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("the Schema field are", schemasFields);

    const updatedServiceData = {
      id: initialData?._id,
      title,
      slug,
      description,
      isReadyToPublish:true,
      details: {},
      mainImage,
      serviceCategory: serviceCategorys,
    };
    
    try {
      await updateService(updatedServiceData);
      onClose();
    } catch (error) {
      console.error("Error updating services:", error);
    }
  };

  const handleCancel = () => {
    onClose();
  };
  const handleSchemaChange = (field, value) => {
    setSchemasFields((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const [serviceDropdown, setServiceDropdown] = useState(false);

  const handleServiceDropdownToggle = () => {
    setServiceDropdown(!serviceDropdown);
  };
  const handleServiceSelect = (value) => {
    setServiceType(value);
    setServiceDropdown(false);
  };

  // const filteredServices = Object.entries(ServicesEnums).filter(
  //   ([key, value]) => value.toLowerCase().includes(serviceType.toLowerCase()),
  // );

  return (
    <div className="rounded-md bg-white p-6">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer hover:scale-[103%]"
          onClick={onClose}
        />

        <h1 className="text-2xl font-semibold">Update Serivce</h1>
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

            <div className="relative">
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Image</h1>
              
               <UploadImageComp setImages={setMainImage} currentData={mainImage}/>
             
            </div>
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
