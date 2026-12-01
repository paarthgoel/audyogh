"use client";

import React, { createContext, useContext, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

// Set up Axios base configuration
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
axios.defaults.baseURL = BASE_URL;

// Create NavbarTabContext
const NavbarTabContext = createContext();

// Custom hook for accessing NavbarTabContext
export const useNavbarTabContext = () => {
  return useContext(NavbarTabContext);
};

// NavbarTabContext Provider
export const NavbarTabProvider = ({ children }) => {
  const token = Cookies.get("token");
  const [tabs, setTabs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all tabs
  const fetchTabs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("/api/tab/all");
      setTabs(response.data); // Assuming API response contains a `tabs` array
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch tabs.");
    } finally {
      setLoading(false);
    }
  };

  // Add a new tab
  const addTab = async (tabName) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        "/api/tab/add",
        { name: tabName },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setTabs((prevTabs) => [...prevTabs, response.data]); // Assuming response returns the created tab
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add tab.");
    } finally {
      setLoading(false);
    }
  };

  // Delete a tab
  const deleteTab = async (tabId) => {
    setLoading(true);
    setError(null);
    try {
      await axios.delete(`/api/tab/${tabId}/delete`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setTabs((prevTabs) => prevTabs.filter((tab) => tab._id !== tabId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete tab.");
    } finally {
      setLoading(false);
    }
  };

  // Add a category to a tab
  const addCategoryToTab = async (tabId, categoryName) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `/api/tab/${tabId}/category/add`,
        {
          name: categoryName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      // Assuming response returns updated tab
      setTabs((prevTabs) =>
        prevTabs.map((tab) =>
          tab._id === tabId
            ? { ...tab, categories: response.data.categories }
            : tab,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add category.");
    } finally {
      setLoading(false);
    }
  };

  // Delete a category from a tab
  const deleteCategoryFromTab = async (tabId, categoryId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.delete(
        `/api/tab/${tabId}/category/${categoryId}/delete`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      // Assuming response returns updated tab
      setTabs((prevTabs) =>
        prevTabs.map((tab) =>
          tab._id === tabId
            ? { ...tab, categories: response.data.categories }
            : tab,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete category.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <NavbarTabContext.Provider
      value={{
        tabs,
        loading,
        error,
        fetchTabs,
        addTab,
        deleteTab,
        addCategoryToTab,
        deleteCategoryFromTab,
      }}
    >
      {children}
    </NavbarTabContext.Provider>
  );
};
