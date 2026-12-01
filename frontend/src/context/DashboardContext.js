"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
const DashboardContext = createContext();

// Custom hook to use the context
export const useDashboardContext = () => useContext(DashboardContext);

// DashboadProvider component
export const DashboadProvider = ({ children }) => {
  const token = Cookies.get("token");

  const [loading, setLoading] = useState(false);

  const getAllDashboardData = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/dashboard/data`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        getAllDashboardData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};
