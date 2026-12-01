"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast"; // Assuming you're using react-hot-toast for notifications
import DashboardTable from "@/components/Table/Table";
import AddProperty from "../resell-property/add/AddProperty";
import UpdateProperty from "./update/UpdateProperty";
import {  useResellPropertyContext } from "@/context/ResellPropertyContext";
import { Button } from "@nextui-org/react";
import Cookies from "js-cookie";
import { USER_ROLE } from "@/utils/navigation";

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
  {name:"READY TO PUBLISH" ,uid:"isApproved",sortable: true},
  { name: "CATEGORY", uid: "category" },
  { name: "SUB CATEGORY", uid: "subCategory" },
  { name: "ACTIONS", uid: "actions" },
];


const initial_visible_values = [
  "id",
  "mainImage",
  "title",
  "slug",
  "address",
  "country",
  "isApproved",
  "isReadyToPublish",
  "postedDate",
  "actions",
];

const Properties = () => {
  const router = useRouter();
  const {
    properties,
    error,
    fetchResellProperty,
    deleteProperty,
  } = useResellPropertyContext();

  const [expandedProperty, setExpandedProperty] = useState(null); // Track which property is expanded
  const [propertiesData, setPropertiesData] = useState([]);
  const [isAddProperty, setIsAddService] = useState(false);
  const [editalbeProperty, setEditableProperty] = useState(null);
  const [publishProperty, setPublishProperty] = useState(null);
  const userRole = Cookies.get("role");

  useEffect(() => {
    console.log(properties);
    fetchResellProperty();
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, []);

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

  const handleEdit = (property) => {
    router.push(`/dashboard/properties/update/${property._id}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      await deleteProperty(id);
    }
  };

  const toggleAccordion = (id) => {
    if (expandedProperty === id) {
      setExpandedProperty(null); // If it's already expanded, collapse it
    } else {
      setExpandedProperty(id); // Expand the selected property
    }
  };

  const handleAddProperty = () => {
    // href = "/dashboard/properties/add";
    setIsAddService(true);
    // router.push(`/post-property`);
  };

  const onFormClose = () => {
    setIsAddService(false);
    setEditableProperty(null);
  };

  const handleEditProperty = (property) => {
    setEditableProperty(property);
  };

  const handlePublishProperty = (id) => {
    const property = properties.find((p) => p._id === id);
    setPublishProperty(property);
  };

  const handleViewDraft = (slug) => {
    router.push(`/dashboard/resell-property-draft/${slug}`);
  };


  return isAddProperty ? (
    <AddProperty onClose={onFormClose} />
  ) : editalbeProperty !== null ? (
    <UpdateProperty onClose={onFormClose} initialData={editalbeProperty} />
  ) : (
    <div className="p-6 bg-[#f3f4f6] min-h-screen">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-semibold">Resell Property</h1>
      </div>

      <DashboardTable
        columnData={columnsData}
        data={propertiesData}
        initial_visible_values={initial_visible_values}
        searchField={"title"}
        addFunction={handleAddProperty}
        deleteFunction={userRole !== USER_ROLE ? handleDelete : null}
        editFunction={userRole !== 'agent' ? handleEditProperty : null}
        publishFunction={handlePublishProperty}
        viewFunction={handleViewDraft}
        propertyStatusDropdown={true}
      />
      {publishProperty && (
        <PublishModel
          property={publishProperty}
          onClose={() => setPublishProperty(null)}
        />
      )}
    </div>
  );
};

const PublishModel = ({ property, onClose }) => {
  const {
    updateResellPropertyStatus
  } = useResellPropertyContext();
  const [isPublishing, setIsPublishing] = useState(property.isReadyToPublish);

  const handleToggle = async () => {
    const newStatus = !isPublishing;
    try {
      setIsPublishing(newStatus);
    } catch (error) {
      console.error("Error updating property status:", error);
    }
  };

  const handleSave = async () => {
    await updateResellPropertyStatus(property, isPublishing);
    onClose();
  };


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30"
      onClick={onClose}
    >
      <div
        className="w-96 rounded-lg bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h1 className="text-xl font-semibold text-gray-800">
          Resale Property
        </h1>
        <p className="mt-3 text-sm text-gray-600">
          Do you want to approve this property?
        </p>


        <div
          className="mt-8 flex justify-end gap-4"
          onClick={(e) => e.stopPropagation()}
        >
          <Button onClick={handleSave} className="bg-gray-800 text-white">Approve</Button>
        </div>

      </div>
    </div>
  );
};

export default Properties;
