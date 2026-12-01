"use client";
import React, { useEffect, useState } from "react";
import { FilterEnum } from "@/utils/navigation";
import { usePropertyFilterOptionContext } from "@/context/FilterOptionContext";
import DashboardTable from "@/components/Table/Table";

const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "FACILITY CATEGORY", uid: "filter", sortable: true },
  { name: "FACILITY", uid: "filterValue", sortable: true },
  { name: "ACTIONS", uid: "actions" },
];

const initial_visible_values = ["id", "filter", "filterValue", "actions"];

const statusOptions = [
  { name: "Industial Unit", uid: "industrial unit" },
  { name: "Core Infra", uid: "core infrastructure" },
  { name: "Social Infra", uid: "social infrastructure" },
  { name: "Park Ownerships", uid: "park ownerships" },
];

const FilterOptions = () => {
  const {
    filterOptions,

    fetchOptions,

    addOption,
    updateOption,
    deleteOption,
  } = usePropertyFilterOptionContext();
  const [filterOptionsData, setFilterOptionsData] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentFilter, setCurrentFilter] = useState(null);
  const [formData, setFormData] = useState({
    filter: "",
    filterValue: "",
  });

  // Fetch filter options on component mount
  useEffect(() => {
    (async () => {
      await fetchOptions();
    })();
  }, []);

  useEffect(() => {
    if (filterOptions.length === 0) return;

    const indexed = filterOptions?.map((user, index) => ({
      ...user,
      id: index + 1,
    }));
    setFilterOptionsData(indexed);
  }, [filterOptions]);

  // Open modal for adding or editing
  const handleOpenModal = (filterOption = null) => {
    setIsEditing(!!filterOption);
    setCurrentFilter(filterOption);
    setFormData(
      filterOption
        ? { filter: filterOption.filter, filterValue: filterOption.filterValue }
        : { filter: "", filterValue: "" },
    );
    setIsModalOpen(true);
  };

  // Close the modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentFilter(null);
    setFormData({ filter: "", filterValue: "" });
  };

  // Handle form submission (Add or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEditing && currentFilter) {
      // Update the filter option using the context API
      await updateOption(currentFilter._id, formData);
    } else {
      // Add a new filter option using the context API
      await addOption(formData);
    }

    handleCloseModal();
    fetchOptions(); // Refresh the options after update or addition
  };

  // Handle deleting an option
  const handleDelete = async () => {
    await deleteOption(id);
    fetchOptions(); // Refresh the options after deletion
  };

  const handleEdit = (option) => {
    handleOpenModal(option);
  };
  return (
    <div className="w-full p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-bold">Facilities</h1>

        {/* <button
                    onClick={() => handleOpenModal()}
                    className="bg-[#022d42] text-white px-4 py-2 rounded-md hover:opacity-95 transition-colors mb-6"
                >
                    Add New Facility
                </button> */}
      </div>

      <DashboardTable
        columnData={columnsData}
        data={filterOptionsData}
        initial_visible_values={initial_visible_values}
        searchField={"filterValue"}
        statusOptions={statusOptions}
        statusColorMap={statusOptions}
        statusReplacement={"filter"}
        deleteFunction={handleDelete}
        addFunction={() => handleOpenModal()}
        editFunction={handleEdit}
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative w-[400px] rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold">
              {isEditing ? "Edit Amenity" : "Add New Amenity"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700">Filter</label>
                <select
                  value={formData.filter}
                  onChange={(e) =>
                    setFormData({ ...formData, filter: e.target.value })
                  }
                  className="w-full rounded-md border p-2"
                  required
                >
                  <option value="" disabled>
                    Select a filter
                  </option>
                  {Object.entries(FilterEnum).map(([key, value]) => (
                    <option
                      key={key}
                      value={value}
                      className="cursor-pointer hover:bg-black"
                    >
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700">Filter Value</label>
                <input
                  type="text"
                  value={formData.filterValue}
                  onChange={(e) =>
                    setFormData({ ...formData, filterValue: e.target.value })
                  }
                  className="w-full rounded-md border p-2"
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

export default FilterOptions;
