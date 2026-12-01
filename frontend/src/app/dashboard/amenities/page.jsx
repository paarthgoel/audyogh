"use client";
import React, {  useEffect, useState } from "react";
import { useAmenityContext } from "@/context/AmenityContext";
import dynamic from "next/dynamic";
const Loader = dynamic(() => import("@/components/atoms/Loader"));
const DashboardTable = dynamic(() => import("@/components/Table/Table"));

const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "ICON", uid: "icon" },
  { name: "NAME", uid: "name", sortable: true },
  { name: "DESCRIPTION", uid: "description", sortable: true },
  { name: "ACTIONS", uid: "actions" },
];

const initial_visible_values = ["id", "icon", "name", "description", "actions"];

const AmenitiesPage = () => {
  const {
    amenities = [],
    fetchAmenities,
    addAmenity,
    updateAmenity,
  } = useAmenityContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAmenity, setCurrentAmenity] = useState(null);
  const [amentiesData, setAmenitiesData] = useState(amenities);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    description: "",
  });

  // Fetch amenities initially
  useEffect(() => {
    fetchAmenities();
  }, []);

  useEffect(() => {
    if (amenities.length > 0) {
      const indexData = amenities?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setAmenitiesData(indexData);
      setLoading(false);
    }
  }, [amenities]);

  // Open modal for adding or editing
  const handleOpenModal = (amenity = null) => {
    if (amenity) setIsEditing(true);

    setCurrentAmenity(amenity);

    setFormData(
      amenity
        ? {
          name: amenity.name,
          icon: amenity.icon,
          description: amenity.description,
        }
        : { name: "", icon: "", description: "" },
    );

    setIsModalOpen(true);
  };

  // Close the modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentAmenity(null);
    setFormData({ name: "", icon: "", description: "" });
  };

  // Submit the form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEditing) {
      // Update the existing amenity
      const updatedAmenity = await updateAmenity(currentAmenity._id, formData);
      // Optimistically update local data if update is successful
      setAmenitiesData((prevAmenities) =>
        prevAmenities.map((amenity) =>
          amenity._id === currentAmenity._id
            ? { ...amenity, ...formData }
            : amenity,
        ),
      );
    } else {
      // Add a new amenity
      const newAmenity = await addAmenity(formData);
    }

    fetchAmenities();
    handleCloseModal();
  };

  console.log("amenities", amentiesData);

  const getAmenitiesWithIds = () =>
    amenities?.map((item, index) => ({ ...item, id: index + 1 })) || [];
  return loading ? (
    <Loader />
  ) : (
    <div className="p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-bold">Amenities</h1>

        {/* <button
          onClick={() => handleOpenModal()}
          className="mb-6 rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-95"
        >
          Add New Amenity
        </button> */}
      </div>

      {amentiesData.length > 0 && (
        <DashboardTable
          columnData={columnsData}
          data={getAmenitiesWithIds()}
          initial_visible_values={initial_visible_values}
          searchField={"name"}
          editFunction={handleOpenModal}
          addFunction={() => handleOpenModal()}
        />
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-1000 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative w-[400px] rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold">
              {isEditing ? "Edit Amenity" : "Add New Amenity"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-md border p-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700">Icon URL</label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData({ ...formData, icon: e.target.value })
                  }
                  className="w-full rounded-md border p-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full rounded-md border p-2"
                  rows="3"
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-md bg-gray-300 px-4 py-2 text-black transition-colors hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-95"
                >
                  {isEditing ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmenitiesPage;
