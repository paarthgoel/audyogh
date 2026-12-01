

import React, { useState } from "react";



const PropertyModal= ({
  isOpen,
  onClose,
  propertyName,
  propertyValue,
  onSave,
}) => {
  const [name, setName] = useState(propertyName);
  const [value, setValue] = useState(propertyValue);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-md w-1/3">
        <h2 className="text-xl font-bold mb-4">Edit Property</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(name, value);
          }}
        >
          <div className="mb-4">
            <label className="block text-gray-700">Property Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Property Value</label>
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 px-4 py-2 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#022d42] text-white px-4 py-2 rounded-md hover:opacity"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyModal;
