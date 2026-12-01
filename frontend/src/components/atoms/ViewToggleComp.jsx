"use client"
import { useEffect, useState } from "react";
import { FaMapMarkedAlt, FaThList, FaTh } from "react-icons/fa";

const ViewToggleComp = ({setSelectedPropertyView,selectedPropertyView='list'}) => {

  return (
    <div className="flex justify-between bg-primary_color rounded-full p-1 min-w-full ">
      {[
        { id: "map", label: "Map View", icon: <FaMapMarkedAlt className="text-[16px] smlg:text-[24px]" /> },
        { id: "list", label: "List View", icon: <FaThList className="text-[16px] smlg:text-[24px]"/> },
        { id: "grid", label: "Grid View", icon: <FaTh  className="text-[16px] smlg:text-[24px]"/> },
      ].map((view) => (
        <button
          key={view.id}
          onClick={() => setSelectedPropertyView(view.id)}
          className={`flex items-center gap-2 px-5 text-[10px] py-2 smlg:py-4 rounded-full transition-colors 
          ${selectedPropertyView === view.id ? "bg-primary-700 text-white" : "text-white/80"}`}
        >
          {view.icon}
          <span className="text-[13px] smlg:text-[16px] smlg:block hidden">{view.label}</span>
          <span className="text-[13px] smlg:text-[16px] smlg:hidden block">{view.label.split(" ")[0]}</span>
        </button>
      ))}
    </div>
  );
};

export default ViewToggleComp;
