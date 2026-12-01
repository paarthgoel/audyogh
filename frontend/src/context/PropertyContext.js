"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const PropertyContext = createContext();

export const usePropertyContext = () => useContext(PropertyContext);

export const PropertyProvider = ({ children }) => {
  const token = Cookies.get("token");

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
  });
  const itemsPerPage = 12;


  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });



  // Fetch properties
  const fetchProperties = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/properties/entire-data`,
        {
          ...getHeaders(),
          params: {
            page,
            limit: itemsPerPage,
          },
        },
      );
      setProperties(response.data.properties);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        totalCount: response.data.totalCount,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch properties",
      );
    } finally {
      setLoading(false);
    }
  };

  // Add a property
  const addProperty = async (property) => {
    setLoading(true);
    try {
      console.log(property);
      const response = await axios.post(
        BASE_URL + "/api/property/add",
        property,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Property added successfully!");
      fetchProperties(); // Reload the properties
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add property");
    } finally {
      setLoading(false);
    }
  };

  // Update a property
  const updateProperty = async (property) => {
    setLoading(true);
    try {
      // Send the update request
      const response = await axios.put(
        BASE_URL + "/api/property/update",
        property,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Property updated successfully!");

      // Update the properties state in context after success
      setProperties((prevProperties) =>
        prevProperties.map((p) =>
          p._id === property.id ? { ...p, ...property } : p,
        ),
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update property");
    } finally {
      setLoading(false);
    }
  };

  const updatePropertyStatus = async (property, status) => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${BASE_URL}/api/property/updateStatus/`,
        { id: property?._id, status: status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setProperties((prev) => {
        return prev.map((p) =>
          p._id === property?._id ? { ...p, isReadyToPublish: status } : p,
        );
      });
      toast.success("Property status updated successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update property status",
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete a property
  const deleteProperty = async (id) => {
    setLoading(true);
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/property/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setProperties((prevProperties) =>
        prevProperties.filter((property) => property._id !== id),
      );
      toast.success("Property deleted successfully!");
    } catch (error) {
      console.log("the error is ", error);
      toast.error(error.response?.data?.message || "Failed to delete property");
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

  return (
    <PropertyContext.Provider
      value={{
        properties,
        loading,
        addProperty,
        updateProperty,
        deleteProperty,
        fetchProperties,
        updatePropertyStatus,
        getPropertyBySlug,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};
