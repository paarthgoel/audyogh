"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardTable from "@/components/Table/Table";
import AddService from "./add/AddServiceCategory";
import UpdateService from "./update/UpdateServiceCategory";
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";

const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "TITLE", uid: "title", sortable: true },


  { name: "POSTED DATE", uid: "postedDate", sortable: true },

  { name: "Is Primary", uid: "isPrimary", sortable: true },
  { name: "ACTIONS", uid: "actions" },
];

const initial_visible_values = [
  "id",
  "title",
  "slug",
  'postedDate',
  "isPrimary",
  "actions",
];

const Services = () => {
  const router = useRouter();
  const {
    serviceCategory,
    loading,
    error,
    addService,
    updateService,
    fetchServiceCategory,
    deleteService,
  } = useServiceCategoryContext();

  const [expandedService, setExpandedService] = useState(null); // Track expanded service details
  const [servicesData, setServicesData] = useState([]);
  const [isAddService, setIsAddService] = useState(false);
  const [editableService, setEditableService] = useState(null);

  useEffect(() => {
    console.log(serviceCategory);
    fetchServiceCategory();
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, [error]);



  useEffect(() => {
    if (serviceCategory?.serviceCategories?.length > 0) {
      const indexData = serviceCategory?.serviceCategories?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setServicesData(indexData);
    }
  }, [serviceCategory]);



  const handleEdit = (servises) => {
    router.push(`/dashboard/services/update/${servises._id}`);
  };
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      console.log('id>>>>>>',id)
      await deleteService(id);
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
    <AddService onClose={onFormClose} />
  ) : editableService !== null ? (
    <UpdateService onClose={onFormClose} initialData={editableService} />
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
        data={servicesData}
        initial_visible_values={initial_visible_values}
        searchField={"title"}
        // deleteFunction={handleDelete}
        addFunction={handleAddService}
        editFunction={handleEditService}
      />
    </div>
  );
};

export default Services;
