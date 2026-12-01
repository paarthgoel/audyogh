"use client";

import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { apiPut } from "@/services/apiServices";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const ResellPropertyContext = createContext();

export const useResellPropertyContext = () => useContext(ResellPropertyContext);

export const ResellPropertyProvider = ({ children }) => {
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
  const fetchResellProperty = async (page = 1,type='entire-data') => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/resell-property/${type}`,
        {
          ...getHeaders(),
          params: {
            page,
            limit: itemsPerPage,
          },
        },
      );

      console.log('response>>>',response)

      setProperties(response.data.resellProperties);
      // setPagination({
      //   currentPage: response.data.pagination.currentPage,
      //   totalPages: response.data.pagination.totalPages,
      //   totalCount: response.data.pagination.totalCount,
      // });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch resale properties",
      );
    } finally {
      setLoading(false);
    }
  };

  // Add a property
  const addResellProperty = async (resellPropertyDetail,newToken=null) => {

    setLoading(true);
    let tempToken = newToken ? newToken : token
    try {
      const response = await axios.post( 
        BASE_URL + "/api/resell-property/add",
        resellPropertyDetail,
        {
          headers: {
            Authorization: `Bearer ${tempToken}`,
          },
        },
      );

      toast.success("Resell Property added successfully!");
      fetchResellProperty();
    } catch (error) {
      console.log('erro>>>>>>',error)
      toast.error(error.response?.data?.message || "Failed to add property");
    } finally {
      setLoading(false);
    }
  };

  // UPDATE  A PROPERTY 
  const updateResellProperty = async (resellPropertyDetail,resellPropertyId) => {
    setLoading(true);
    try {
 
      const response = await axios.put(
        BASE_URL + `/api/resell-property/update/${resellPropertyId}`,
        resellPropertyDetail,
        {
          headers: {
           
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Resale Property updated successfully!");

      // Update the properties state in context after success
      setProperties((prevProperties) =>
        prevProperties.map((p) =>
          p._id === resellPropertyId ? { ...p, ...resellPropertyDetail } : p,
        ),
      );
    } catch (error) {
      console.log('errro>>>>>',error)
      toast.error(error.response?.data?.message || "Failed to update property");
    } finally {
      setLoading(false);
    }
  };

  //UPDATE RESELL PROPERTY STATUS
  const updateResellPropertyStatus = async (property, status) => {
    setLoading(true);
    try {
      const response = await axios.put(
        `${BASE_URL}/api/resell-property/publish/${property?._id}`,{},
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
      fetchResellProperty()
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
        `${BASE_URL}/api/resell-property/delete/${id}`,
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


  const getResellPropertyBySlug = async (slug) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + `/api/resell-property/${slug}`);
      return response?.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch properties",
      );
    } finally {
      setLoading(false);
    }
  };


  const getAllNonPublishResellProperty = async () => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + `/api/resell-property/nonPublished`);
      console.log('response>>>>',response);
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
    <ResellPropertyContext.Provider
      value={{
        properties,
        loading,
        addResellProperty,
        updateResellProperty,
        deleteProperty,
        fetchResellProperty,
        updateResellPropertyStatus,
        getResellPropertyBySlug,
        getAllNonPublishResellProperty,    
      }}
    >
      {children}
    </ResellPropertyContext.Provider>
  );
};
