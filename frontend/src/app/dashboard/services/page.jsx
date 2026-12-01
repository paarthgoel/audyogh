"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useServicesContext } from "@/context/ServicesContext";
import DashboardTable from "@/components/Table/Table";
import AddService from "./add/AddService";
import UpdateService from "./update/UpdateService";

const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "TITLE", uid: "title", sortable: true },

  { name: "DETAILS", uid: "details" },
  { name: "POSTED DATE", uid: "postedDate", sortable: true },

  // { name: "CITY", uid: "city", sortable: true },
  // { name: "STATE", uid: "state", sortable: true },
  // { name: "COUNTRY", uid: "country", sortable: true },
  // { name: "READY TO PUBLISH", uid: "isReadyToPublish", sortable: true },
  { name: "SERVICE TYPE", uid: "serviceCategory", sortable: true },
  { name: "ACTIONS", uid: "actions" },
];

const initial_visible_values = [
  "id",
  "mainImage",
  "title",
  "slug",
  "serviceCategory",
  // "country",
  // "isReadyToPublish",
  "actions",
];

const Services = () => {
  const router = useRouter();
  const {
    services,
    loading,
    error,
    addService,
    updateService,
    fetchServices,
    deleteService,
  } = useServicesContext();

  const [expandedService, setExpandedService] = useState(null); // Track expanded service details
  const [servicesData, setServicesData] = useState([]);
  const [isAddService, setIsAddService] = useState(false);
  const [editableService, setEditableService] = useState(null);

  useEffect(() => {
    console.log(services);
    fetchServices();
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, [error]);

  useEffect(() => {
    if (services.length > 0) {
      const indexData = services?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setServicesData(indexData);
    }
  }, [services]);

  const handleEdit = (servises) => {
    router.push(`/dashboard/services/update/${servises._id}`);
  };
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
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
    setEditableService(service);
  };

  return isAddService ? (
    <AddService onClose={onFormClose} />
  ) : editableService !== null ? (
    <UpdateService onClose={onFormClose} initialData={editableService} />
  ) : (
    <div className="flex flex-col p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-semibold">Services</h1>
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
        deleteFunction={handleDelete}
        addFunction={handleAddService}
        editFunction={handleEditService}
      />
    </div>
  );
};

export default Services;
