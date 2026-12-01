"use client";
import React, { useEffect } from "react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { FaArrowLeftLong } from "react-icons/fa6";
import DashBoardInput from "@/components/atoms/DashBoardInput";
import UploadImageComp from "@/components/atoms/UploadImageComp";
import { useBlogContext } from "@/context/blogContext";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const UpdateBlog = ({ initialData, onClose=()=>{} }) => {

  const {updateBlog} = useBlogContext();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mainImage, setMainImage] = useState("");
  const [errors, setErrors] = useState({});
  
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.content);
      setMainImage(initialData.bannerImage);
    }
  }, [initialData]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    const updatedBlogData = {
      id: initialData?._id,
      title,
     content: description,
     bannerImage: mainImage,
    };
    console.log("the blog data", updatedBlogData);
    try {
      await updateBlog(updatedBlogData);
      onClose();
    } catch (error) {
      console.error("Error updating services:", error);
    }
  };



  return (
    <div className="rounded-md bg-white p-6">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer hover:scale-[103%]"
          onClick={onClose}
        />

        <h1 className="text-2xl font-semibold">Update Blog</h1>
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
                label={"Blog Title"}
                value={title}
                onChange={setTitle}
                className="w-full rounded-md border p-3"
                required
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title}</p>
              )}
            </div>

          
            <div className="relative">
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Image</h1>
               <UploadImageComp currentData={mainImage} setImages={setMainImage}/>   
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
              onClick={onClose}
              className="rounded-md bg-gray-400 px-6 py-2 text-white hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-95"
            >
              Update Blog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateBlog;
