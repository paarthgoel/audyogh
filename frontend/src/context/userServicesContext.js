"use client";
import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

// Create the context
const UserServicesContext = createContext();

// Custom hook to use the context
export const useUserServicesContext = () => useContext(UserServicesContext);

// UserServicesProvider component
export const UserServicesProvider = ({ children }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [isHasMoreData, setIsHasMoreData] = useState(true);

  const fetchServiceCategory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/service-categories");

      setServices(response.data.serviceCategories);
      setIsHasMoreData(response.data.currentPage < response.data.totalPages);
      setLoading(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch service",
      );
    } finally {
      setLoading(false);
    }
  };

  const getServiceCategoryBySlug = async (slug) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + `/api/service-category/${slug}`);
      console.log('response>>>>>>',response)
    
      return response?.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch services",
      );
    } finally {
      setLoading(false);
    }
  };

  const getServiceBySlug = async (slug) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + `/api/service/${slug}`);
      console.log('response>>>>>>',response)
    
      return response?.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch services",
      );
    } finally {
      setLoading(false);
    }
  };

  

  const returnAllServices = async () => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/services");
      return response.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch services",
      );
    } finally {
      setLoading(false);
    }
  };



  const reSetting = () => {
    console.log("Here we are resetting");
    setServices([]);
    setCurrentPage(1);
    setIsHasMoreData(true);
  };

  return (
    <UserServicesContext.Provider
      value={{
        fetchServiceCategory,
        services,
        returnAllServices,
        getServiceCategoryBySlug,
        getServiceBySlug,
        loading,
        isHasMoreData,
        currentPage,
        setCurrentPage,
        reSetting,
      }}
    >
      {children}
    </UserServicesContext.Provider>
  );
};
