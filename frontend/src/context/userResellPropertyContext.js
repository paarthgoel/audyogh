

"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const ResellPropertyContext = createContext();

export const useUserResellPropertyContext = () => useContext(ResellPropertyContext);

export const UserResellPropertyProvider = ({ children }) => {
  const [resellProperties, setResellProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [isHasMoreData, setIsHasMoreData] = useState(true);



  // Fetch properties
  const fetchResellProperties = async (queryParam, page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/resell-properties`, {
        params: { ...queryParam, page: page || currentPage, limit },
      });
      setResellProperties([...resellProperties, ...response.data.resellProperties]);
     
      setIsHasMoreData(response.data.currentPage < response.data.totalPages);
      setLoading(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch properties",
      );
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

  const reSetting = () => {
    console.log("Here we are resetting");
    setResellProperties([]);
    setCurrentPage(1);
    setIsHasMoreData(true);
  };

  return (
    <ResellPropertyContext.Provider
      value={{
        fetchResellProperties,
        resellProperties,
        loading,
        getResellPropertyBySlug,
        isHasMoreData,
        currentPage,
        setCurrentPage,
        reSetting
      }}
    >
      {children}
    </ResellPropertyContext.Provider>
  );
};
