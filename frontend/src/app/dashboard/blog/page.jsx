"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardTable from "@/components/Table/Table";
import AddBlog from "./add/AddBlog";
import UpdateBlog from "./update/UpdateBlog";
import { useBlogContext } from "@/context/blogContext";


const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "TITLE", uid: "title", sortable: true },
  { name: "DESCRIPTION", uid: "content" },
  { name: "POSTED DATE", uid: "postedDate", sortable: true },
  { name: "ACTIONS", uid: "actions" },
];

const initial_visible_values = [
  "id",
  "title",
  'postedDate',
  'content',
  "isPrimary",
  "actions",
];

const Blog = () => {
  const router = useRouter();
  const {
    blog,
    error,
    fetchBlog,
    deleteBlog,
  } = useBlogContext();

  const [expandedService, setExpandedService] = useState(null); // Track expanded service details
  const [blogData, setBlogData] = useState([]);
  const [isAddService, setIsAddService] = useState(false);
  const [editableService, setEditableService] = useState(null);


  useEffect(() => {
    fetchBlog();
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, [error]);



  useEffect(() => {
    if (blog?.length > 0) {
      const indexData = blog?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setBlogData(indexData);
    }
  }, [blog]);


  console.log('blogs>>>>>>>',blog);

  const handleEdit = (servises) => {
    router.push(`/dashboard/services/update/${servises._id}`);
  };
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      console.log('id>>>>>>',id)
      await deleteBlog(id);
    }
  };

  const toggleAccordion = (id) => {
    if (expandedService === id) {
      setExpandedService(null); // If it's already expanded, collapse it
    } else {
      setExpandedService(id); // Expand the selected property
    }
  };

  const handleAddService = () => {
    // href = "/dashboard/properties/add";
    setIsAddService(true);
  };

  const onFormClose = () => {
    setIsAddService(false);
    setEditableService(null);
  };

  const handleEditService = (service) => {
     console.log('services>>>edit>>',service)
    setEditableService(service);
  };

  return isAddService ? (
    <AddBlog onClose={onFormClose} />
  ) : editableService !== null ? (
    <UpdateBlog onClose={onFormClose} initialData={editableService} />
  ) : (
    <div className="flex flex-col p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-semibold">Service Category</h1>
        {/* <Link
          href="/dashboard/services/add"
          className="my-2 self-end rounded-md bg-[#022d42] p-4 text-white shadow-lg transition-colors hover:opacity-95"
        >
          Add Service
        </Link> */}
      </div>

      <DashboardTable
        columnData={columnsData}
        data={blogData}
        initial_visible_values={initial_visible_values}
        searchField={"title"}
        // deleteFunction={handleDelete}
        addFunction={handleAddService}
        editFunction={handleEditService}
        deleteFunction={()=>{}}
        publishFunction={()=>{}}
      />
    </div>
  );
};

export default Blog;
