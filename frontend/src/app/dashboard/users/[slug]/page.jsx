"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardTable from "@/components/Table/Table";
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";
import { useResellPropertyContext } from "@/context/ResellPropertyContext";
import { userData } from "@/testdata/overview-data";

   const columnsData = [
    { name: "ID", uid: "id", sortable: true },
    { name: "TITLE", uid: "title", sortable: true },
    { name: "BEST SELLER", uid: "isBestSeller" },
    { name: "DESCRIPTION", uid: "description", sortable: true },
    { name: "PRICE", uid: "price", sortable: true },
    { name: "ADDRESS", uid: "address", sortable: true },
    { name: "CITY", uid: "city", sortable: true },
    { name: "STATE", uid: "state", sortable: true },
    { name: "COUNTRY", uid: "country", sortable: true },
    { name: "POSTAL CODE", uid: "postalCode" },
    { name: "CONTACT NAME", uid: "contactName" },
    { name: "CONTACT PHONE", uid: "contactPhone" },
    { name: "CONTACT EMAIL", uid: "contactEmail" },
    { name: "POSTED DATE", uid: "postedDate" },
  
    { name: "READY TO PUBLISH", uid: "isReadyToPublish", sortable: true },
    { name: "CATEGORY", uid: "category" },
    { name: "SUB CATEGORY", uid: "subCategory" },
    { name: "ACTIONS", uid: "actions" },
  ];

// const initial_visible_values = [
//   "id",
//   "title",
//   "slug",
//   'postedDate',
//   "isPrimary",
//   "actions",
// ];

const initial_visible_values = [
    "id",
    "mainImage",
    "title",
    "slug",
    "address",
    "country",
    "isReadyToPublish",
    "postedDate",
    "actions",
  ];

const page = () => {
  const router = useRouter();
  const [propertiesData,setPropertiesData] = useState([])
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
    const {
      properties,
      addProperty,
      updateProperty, 
      fetchResellProperty,
      deleteProperty,
    } = useResellPropertyContext();

    console.log('resell proerty data admin>>>>>>>>',properties)

  useEffect(() => {
    console.log(serviceCategory);
    fetchServiceCategory();
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, [error]);

  useEffect(() => {
    console.log("seconduse effect pei propoerties", properties);
    if (properties.length > 0) {
      const indexData = properties?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setPropertiesData(indexData);
    }
  }, [properties]);



  useEffect(() => {
    if (serviceCategory?.serviceCategories?.length > 0) {
      const indexData = serviceCategory?.serviceCategories?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setServicesData(indexData);
    }
  }, [serviceCategory]);

  useEffect(()=>{
    fetchResellProperty()
  },[])


  console.log('userData>>>',userData)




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

  return <div className="flex flex-col p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-semibold">User Detail</h1>
        {/* <Link
          href="/dashboard/services/add"
          className="my-2 self-end rounded-md bg-[#022d42] p-4 text-white shadow-lg transition-colors hover:opacity-95"
        >
          Add Service
        </Link> */}
      </div>

      <DashboardTable
        columnData={columnsData}
        data={propertiesData}
        initial_visible_values={initial_visible_values}
        searchField={"title"}
        // deleteFunction={handleDelete}
        addFunction={handleAddService}
        editFunction={handleEditService}
      />
    </div>
  
};

export default page;
