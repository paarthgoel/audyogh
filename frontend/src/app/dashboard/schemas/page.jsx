"use client";

import React, { useState, useEffect } from "react";
import { useSchemaContext } from "@/context/SchemaContext";

const MONGO_DATA_TYPES = [
  "String",
  "Number",
  "Boolean",
  "Date",
  "ObjectId",
  "Array",
  // "Map",
];

const SchemasPage = () => {
  const { schemas, fetchSchemas, addSchema, updateSchema } = useSchemaContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [schemasData, setSchemasData] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentSchema, setCurrentSchema] = useState(null);
  const [formData, setFormData] = useState({ name: "", schema: {} });

  useEffect(() => {
    fetchSchemas();
    console.log(schemas);
  }, []);
  useEffect(() => {
    setSchemasData(schemas);
  }, [schemas]);

  // Open the modal for adding or editing a schema
  const handleOpenModal = (schema = null) => {
    setIsEditing(!!schema);
    setCurrentSchema(schema);
    setFormData(
      schema
        ? { name: schema.name, schema: schema.schema }
        : { name: "", schema: {} },
    );
    setIsModalOpen(true);
  };

  // Close the modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentSchema(null);
    setFormData({ name: "", schema: {} });
  };

  // Add or update schema
  const handleSubmit = (e) => {
    e.preventDefault();
    const formattedSchema = formData.schema;
    // new Map(Object.entries(formData.schema));
    if (isEditing) {
      updateSchema(currentSchema._id, {
        name: formData.name,
        schema: formattedSchema,
      });
    } else {
      console.log(formattedSchema);
      addSchema({ name: formData.name, schema: formattedSchema });
    }
    handleCloseModal();
  };

  // Add a new field to the schema
  const addField = () => {
    setFormData((prev) => ({
      ...prev,
      schema: {
        ...prev.schema,
        [`field${Object.keys(prev.schema).length + 1}`]: "String",
      },
    }));
  };

  // Handle field name and type changes
  const handleFieldChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      schema: { ...prev.schema, [key]: value },
    }));
  };
  const handleFieldKeyChange = (oldKey, newKey) => {
    const entries = Object.entries(formData.schema);
    const updatedEntries = entries.map(([key, value]) =>
      key === oldKey ? [newKey, value] : [key, value],
    );
    const updatedSchema = Object.fromEntries(updatedEntries);
    setFormData((prev) => ({
      ...prev,
      schema: updatedSchema,
    }));
  };

  // Delete a field from the schema
  const deleteField = (key) => {
    const { [key]: _, ...rest } = formData.schema;
    setFormData((prev) => ({ ...prev, schema: rest }));
  };

  console.log("the form data is ", formData);

  return (
    <div className="p-6">
      <div className="flex w-full flex-col items-start justify-center space-y-4">
        <div className="flex w-full items-center justify-between">
          <h1 className="mb-6 text-3xl font-bold">Schemas</h1>
          {/* <button
            onClick={() => handleOpenModal()}
            className="mb-6 rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-95"
          >
            Add New Schema
          </button> */}
        </div>
        <div className="flex min-w-64 flex-col gap-4">
          {console.log(schemasData)}
          {schemasData.length &&
            schemasData?.map((schema) => (
              <div
                // key={schema._id}
                className="relative flex items-center justify-between rounded-lg border border-gray-300 bg-white p-4 shadow-sm transition-all hover:shadow-lg"
              >
                <div className="flex flex-col gap-4">
                  <h3 className="text-lg font-semibold">{schema?.name}</h3>
                  <details className="mb-2">
                    <summary className="cursor-pointer rounded bg-gray-200 px-2 py-1 font-medium text-gray-700">
                      Schema
                    </summary>
                    <ul className="list-inside list-disc rounded-md p-2">
                      {Object.entries(schema?.schema || {}).map(
                        ([key, value]) => (
                          <li
                            key={key}
                            className="mt-2 rounded-md bg-teal-50 p-2 text-sm"
                          >
                            <span className="font-semibold">{key}</span>:{" "}
                            {value}
                          </li>
                        ),
                      )}
                    </ul>
                  </details>
                </div>
                <div className="relative space-x-3 self-start">
                  <button
                    onClick={() => handleOpenModal(schema)}
                    className="rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-90"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Modal for Adding/Editing Schema */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative w-[600px] rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold">
              {isEditing ? "Edit Schema" : "Add New Schema"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700">Schema Name</label>
                <div className="w-full rounded-md border p-2">
                  {formData.name}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700">Schema Fields</label>
                <div className="space-y-4">
                  {Object.entries(formData.schema).map(([key, type], index) => (
                    <div key={index} className="flex items-center space-x-4">
                      <input
                        type="text"
                        value={key}
                        onChange={(e) =>
                          handleFieldKeyChange(key, e.target.value)
                        }
                        placeholder="Field Name"
                        className="flex-1 rounded-md border p-2"
                        required
                      />
                      <select
                        value={type}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                        className="rounded-md border p-2"
                      >
                        {MONGO_DATA_TYPES.map((dataType) => (
                          <option key={dataType} value={dataType}>
                            {dataType}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteField(key)}
                        className="font-bold text-red-500"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addField}
                  className="mt-2 rounded-md bg-gray-200 px-4 py-2 transition-colors hover:bg-gray-300"
                >
                  Add Field
                </button>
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

export default SchemasPage;
