"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const ServiceCategoryContext = createContext();

export const useServiceCategoryContext = () => useContext(ServiceCategoryContext);

export const ServiceCategoryProvider = ({ children }) => {
  const token = Cookies.get("token");
  const [serviceCategory, setServiceCategory] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Fetch all services
  const fetchServiceCategory = async (queryParam) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/service-categories", {
        params: queryParam,
      });
      setServiceCategory(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch services");
    } finally {
      setLoading(false);
    }
  };

  // ADD NEW SERVICE CATEGORY
  const addServiceCategory = async (service) => {
    setLoading(true);
    try {
      const response = await axios.post(
        BASE_URL + "/api/service-category/add",
        service,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Service added successfully!");
      fetchServiceCategory(); 
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add service");
    } finally {
      setLoading(false);
    }
  };

  // Update an existing service
  const updateCategoryService = async (service) => {
    console.log('service>update>>>',service)
    setLoading(true);
    try {
      const response = await axios.put(
        BASE_URL + `/api/service-category/${service?.id}`,
        service,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Service updated successfully!");
      // setServiceCategory((prevServices) =>
      //   prevServices.map((s) =>
      //     s._id === service.id ? { ...s, ...service } : s,
      //   ),
      // );
      fetchServiceCategory()
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update service");
    } finally {
      setLoading(false);
    }
  };

  // Publish a service
  const publishService = async (serviceId) => {
    setLoading(true);
    try {
      const response = await axios.put(
        BASE_URL + "/api/service/publish",
        {
          id: serviceId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Service published successfully!");
      fetchServiceCategory(); // Reload the services list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to publish service");
    } finally {
      setLoading(false);
    }
  };

  
  const deleteService = async (id) => {
    setLoading(true);
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/service-categories/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setServiceCategory((prevServices) =>
        prevServices.filter((service) => service._id !== id),
      );
      toast.success("Service deleted successfully!");
    } catch (error) {
      console.log("the error is ", error);
      toast.error(error.response?.data?.message || "Failed to delete service");
    } finally {
      setLoading(false);
    }
  };


  return (
    <ServiceCategoryContext.Provider
      value={{
        serviceCategory,
        loading,
        addServiceCategory,
        updateCategoryService,
        publishService,
        fetchServiceCategory,
        deleteService,
      }}
    >
      {children}
    </ServiceCategoryContext.Provider>
  );
};
