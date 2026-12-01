import React from "react";

const DashBoardInput = ({ label, value, onChange, placeholder, errors }) => {
  return (
    <div className="space-y-1">
      <label className="block text-[18px] font-semibold text-gray-700">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border p-2 outline-none"
        required
      />
      {errors?.title && <p className="text-sm text-red-500">{errors.title}</p>}
    </div>
  );
};


export default DashBoardInput;
