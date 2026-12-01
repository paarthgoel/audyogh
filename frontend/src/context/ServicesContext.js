"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const ServicesContext = createContext();

export const useServicesContext = () => useContext(ServicesContext);

export const ServicesProvider = ({ children }) => {
  const token = Cookies.get("token");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Fetch all services
  const fetchServices = async (queryParam) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/services", {
        params: queryParam,
      });
      setServices(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch services");
    } finally {
      setLoading(false);
    }
  };

  // Add a new service
  const addService = async (service) => {
    setLoading(true);
    try {
      const response = await axios.post(
        BASE_URL + "/api/service/add",
        service,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Service added successfully!");
      fetchServices(); // Reload the services list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add service");
    } finally {
      setLoading(false);
    }
  };

  // Update an existing service
  const updateService = async (service) => {
    setLoading(true);
    try {
      const response = await axios.put(
        BASE_URL + "/api/service/update",
        service,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Service updated successfully!");
      setServices((prevServices) =>
        prevServices.map((s) =>
          s._id === service.id ? { ...s, ...service } : s,
        ),
      );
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
      fetchServices(); // Reload the services list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to publish service");
    } finally {
      setLoading(false);
    }
  };

  // Fetch non-published services
  const fetchNonPublishedServices = async () => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/service/nonPublished");
      setServices(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch non-published services",
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteService = async (id) => {
    setLoading(true);
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/service/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setServices((prevServices) =>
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
    <ServicesContext.Provider
      value={{
        services,
        loading,
        addService,
        updateService,
        deleteService,
        publishService,
        fetchServices,
        fetchNonPublishedServices,
      }}
    >
      {children}
    </ServicesContext.Provider>
  );
};
