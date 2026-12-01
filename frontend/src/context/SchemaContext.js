"use client";

import React, { createContext, useContext, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

// Set up Axios base configuration
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
axios.defaults.baseURL = BASE_URL;

// Create SchemaContext
const SchemaContext = createContext();

// Custom hook for accessing SchemaContext
export const useSchemaContext = () => {
  return useContext(SchemaContext);
};

// SchemaContext Provider
export const SchemaProvider = ({ children }) => {
  const token = Cookies.get("token");
  const [schemas, setSchemas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch schemas from API
  const fetchSchemas = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/schemas", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSchemas(response.data); // Assuming API response contains a `schemas` array
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch schemas.");
    } finally {
      setLoading(false);
    }
  };
  const fetchServiceSchema = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/schema?name=service", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSchemas(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch schemas.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPropertySchema = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/schema?name=property", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSchemas(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch schemas.");
    } finally {
      setLoading(false);
    }
  };

  // Add a new schema
  const addSchema = async (schemaData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post("/api/schema", schemaData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSchemas(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add schema.");
    } finally {
      setLoading(false);
    }
  };

  // Update an existing schema
  const updateSchema = async (schemaId, updatedData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.put(
        `/api/schema`,
        {
          id: schemaId,
          ...updatedData,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      fetchSchemas();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update schema.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SchemaContext.Provider
      value={{
        schemas,
        loading,
        error,
        fetchSchemas,
        fetchServiceSchema,
        addSchema,
        updateSchema,
        fetchPropertySchema,
      }}
    >
      {children}
    </SchemaContext.Provider>
  );
};
