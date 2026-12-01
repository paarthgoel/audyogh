"use client";
import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

// Create the context
const UserPropertyContext = createContext();

// Custom hook to use the context
export const useUserPropertyContext = () => useContext(UserPropertyContext);

// UserPropertyProvider component
export const UserPropertyProvider = ({ children }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages,setTotalPages] = useState(1);

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(30);
  const [isHasMoreData, setIsHasMoreData] = useState(true);

  const fetchProperties = async (queryParam, page) => {

    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/properties", {
        params: { ...queryParam, page: page, limit },
      });

      console.log('resposne>>>',response)
      setTotalPages(response.data.totalPages)
      setProperties(response.data.properties);
      // setIsHasMoreData(response.data.currentPage < response.data.totalPages);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch properties",
      );
    } finally {
      setLoading(false);
    }
  };

  const returnAllProperties = async () => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/properties");
      return response.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch properties",
      );
    } finally {
      setLoading(false);
    }
  };

  const getPropertyBySlug = async (slug) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + `/api/property/${slug}`);
      return response?.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch properties",
      );
    } finally {
      setLoading(false);
    }
  };

  const reSetting = () => {
    console.log("Here we are resetting");
    setProperties([]);
    setCurrentPage(1);
    setIsHasMoreData(true);
  };

  return (
    <UserPropertyContext.Provider
      value={{
        fetchProperties,
        properties,
        returnAllProperties,
        getPropertyBySlug,
        loading,
        isHasMoreData,
        currentPage,
        setCurrentPage,
        reSetting,
        totalPages
      }}
    >
      {children}
    </UserPropertyContext.Provider>
  );
};
