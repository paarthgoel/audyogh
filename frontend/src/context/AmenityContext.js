"use client";

import React, { createContext, useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

// Create the Amenity Context
const AmenityContext = createContext();

export const useAmenityContext = () => {
  return useContext(AmenityContext);
};

// Provider Component
export const AmenityProvider = ({ children }) => {
  const token = Cookies.get("token");
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all amenities
  const fetchAmenities = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/amenities/all");
      setAmenities(response.data); // Assuming the response contains amenities array
      // toast.success("Amenities fetched successfully!");
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || "Failed to fetch amenities.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const returnAllAmenities = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/amenities/all");
      return response.data;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || "Failed to fetch amenities.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Add a new amenity
  const addAmenity = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        "/api/amenity/add",
        { ...data, iconUrl: data?.icon },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setAmenities((prev) => [...prev, response.data]); // Update state with the new amenity
      // toast.success("Amenity added successfully!");
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Failed to add amenity.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Update an existing amenity
  const updateAmenity = async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.put(
        `/api/amenity/update`,
        { id, ...data, iconUrl: data?.icon },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setAmenities((prev) =>
        prev.map((amenity) => (amenity._id === id ? response.data : amenity)),
      );
      toast.success("Amenity updated successfully!");
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || "Failed to update amenity.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AmenityContext.Provider
      value={{
        amenities,
        loading,
        error,
        fetchAmenities,
        addAmenity,
        updateAmenity,
        returnAllAmenities,
      }}
    >
      {children}
    </AmenityContext.Provider>
  );
};
