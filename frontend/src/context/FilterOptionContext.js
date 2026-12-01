"use client";

import React, { createContext, useContext, useState } from "react";
import axios from "axios";
import { DistanceFilters, FilterEnum, FilterNumericEnums } from "@/utils/navigation";
import { IndustrialParkType } from "@/testdata/site-data";

// Axios base configuration
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
axios.defaults.baseURL = BASE_URL;

// Create PropertyFilterOptionContext
const PropertyFilterOptionContext = createContext();

// Custom hook for accessing PropertyFilterOptionContext
export const usePropertyFilterOptionContext = () => {
  return useContext(PropertyFilterOptionContext);
};

// Numertic shit
const theDistanceObject = {
  location: {
    type: "string",
    options: [
      "india",
      "africa",
      "maharashtra",
      "madhya pradesh",
      "gujarat",
      "rajasthan",
      "uttar pradesh",
      "punjab",
      "kerala",
      "haryana",
      "andhra pradesh",
      "tamil nadu",
      "chhattisgarh",
      "karnataka",
      "odisha",
      "telangana",
      "uttarakhand"
    ],
  },
  greenRating : {
    type : "string",
    options : ["platinum", "gold", "silver"]
  },
  parkType : {
    type : "string",
    options : IndustrialParkType
  }

  // city: {
  //   type: "string",
  //   options: [
  //     "india",
  //     "usa",
  //     "africa",
  //     "delhi",
  //     "mumbai",
  //     "banglore",
  //     "maharastra",
  //     "kolkata",
  //     "kerala",
  //     "himachal",
  //     "UP",
  //   ],
  // },
};
Object.entries(DistanceFilters).map(([key, value]) => {
  theDistanceObject[value] = {
    type: "range",
    options: [0, 120],
  };
});

// PropertyFilterOptionContext Provider
export const PropertyFilterOptionProvider = ({ children }) => {
  const [structureFilters, setStructureFilters] = useState(theDistanceObject);
  const [filterOptions, setFilterOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStructureFilters = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        "/api/filter-options/get-structure-filters",
      );
      console.log('fetchStructureFilters>>>>', response.data);
      return response.data; // Assuming API returns an array of filterOptions
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch filterOptions.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all filterOptions
  const fetchOptions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/filter-options/get-all");
      setFilterOptions(response.data); // Assuming API returns an array of filterOptions
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch filterOptions.");
    } finally {
      setLoading(false);
    }
  };

  // Get an option by ID
  const fetchOptionById = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/filter-options/get/${id}`);
      return response.data; // Assuming API returns a single option object
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch the option.");
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Add a new option
  const addOption = async (optionData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post("/api/filter-options/add", optionData);
      setFilterOptions((prevOptions) => [...prevOptions, response.data]); // Add new option to state
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add option.");
    } finally {
      setLoading(false);
    }
  };

  // Update an existing option
  const updateOption = async (id, updatedData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.put(
        `/api/filter-options/update/${id}`,
        updatedData,
      );
      setFilterOptions((prevOptions) =>
        prevOptions.map((option) =>
          option._id === id ? { ...option, ...response.data } : option,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update option.");
    } finally {
      setLoading(false);
    }
  };

  // Delete an option
  const deleteOption = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await axios.delete(`/api/filter-options/delete/${id}`);
      setFilterOptions((prevOptions) =>
        prevOptions.filter((option) => option._id !== id),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete option.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PropertyFilterOptionContext.Provider
      value={{
        filterOptions,
        loading,
        error,
        structureFilters,
        fetchOptions,
        fetchOptionById,
        addOption,
        updateOption,
        deleteOption,
        fetchStructureFilters,
      }}
    >
      {children}
    </PropertyFilterOptionContext.Provider>
  );
};
