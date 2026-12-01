"use client";
import React, { useState, useEffect } from "react";
import { usePropertyContext } from "@/context/PropertyContext"; 
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast"; 
import dynamic from "next/dynamic";
const DashboardTable = dynamic(() => import("@/components/Table/Table"));
const UpdateProperty = dynamic(() => import("./update/UpdateProperty"));
const AddProperty = dynamic(() => import("./add/AddProperty"));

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

const Properties = () => {
  const router = useRouter();
  const {
    properties,
    loading,
    error,
    addProperty,
    updateProperty,
    fetchProperties,
    deleteProperty,
  } = usePropertyContext();

  const [expandedProperty, setExpandedProperty] = useState(null); // Track which property is expanded
  const [propertiesData, setPropertiesData] = useState([]);
  const [isAddProperty, setIsAddService] = useState(false);
  const [editalbeProperty, setEditableProperty] = useState(null);
  const [publishProperty, setPublishProperty] = useState(null);

  useEffect(() => {
    console.log(properties);
    fetchProperties();
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, [error]);

  useEffect(() => {
    console.log("seconduse effect pei propoerties", properties);
    if (properties?.length > 0) {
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
    router.push(`/dashboard/draft/${slug}`);
  };

  return isAddProperty ? (
    <AddProperty onClose={onFormClose} />
  ) : editalbeProperty !== null ? (
    <UpdateProperty onClose={onFormClose} initialData={editalbeProperty} />
  ) : (
    <div className="p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-semibold">Properties</h1>
      </div>

      <DashboardTable
        columnData={columnsData}
        data={propertiesData}
        initial_visible_values={initial_visible_values}
        searchField={"title"}
        addFunction={handleAddProperty}
        deleteFunction={handleDelete}
        editFunction={handleEditProperty}
        publishFunction={handlePublishProperty}
        viewFunction={handleViewDraft}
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
  const { updatePropertyStatus } = usePropertyContext();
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
    await updatePropertyStatus(property, isPublishing);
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
          Publish Property 
        </h1>
        <p className="mt-3 text-sm text-gray-600">
          Toggle the switch below to update the publish status for this
          property.
        </p>
        <div
          className="mt-6 flex items-center justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-gray-700">Ready to Publish</span>
          <button
            onClick={handleToggle}
            className={`relative h-6 w-12 rounded-full ${isPublishing ? "bg-cta-darker" : "bg-gray-300"
              } transition-all duration-300`}
          >
            <div
              className={`absolute left-0 top-1/2 -translate-y-1/2 transform ${isPublishing ? "translate-x-[170%]" : "translate-x-1"
                } h-4 w-4 rounded-full bg-white shadow-md transition-all duration-300`}
            />
          </button>
        </div>
        <div
          className="mt-8 flex justify-end gap-4"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleSave}
            className="rounded-md bg-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-400"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default Properties;
