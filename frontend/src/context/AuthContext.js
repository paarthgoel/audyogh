"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { set } from "zod";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
// Create the context
const AuthContext = createContext();

// Custom hook to use the context
export const useAuthContext = () => useContext(AuthContext);

// UserProvider component
export const UserProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({});
  const [currentToken, setCurrentToken] = useState(null);
  const router = useRouter();
  const [tokenLoading, setTokenLoading] = useState(false);

  useEffect(() => {
    if (Cookies.get("token")) {
      setCurrentToken(Cookies.get("token"));
    }
  }, []);

  useEffect(() => {
    setTokenLoading(true);
    const token = Cookies.get("token");
    const role = Cookies.get("role");
    const userId = Cookies.get("id");

    if (token && role && userId) {
      setCurrentToken(token);
      setUser({
        id: userId,
        role: role,
      });
    }
    setTokenLoading(false);
  }, []);

  // Register user
  const registerUser = async (userData) => {
    setLoading(true);
    try {
      const response = await axios.post(
        BASE_URL + "/api/user/register",
        userData,
      );
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed!");
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const loginUser = async (credentials) => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${BASE_URL}/api/user/login`,
        credentials,
      );
      if (response.data.success) {
        setUser({
          id: response.data.id,
          role: response.data.role,
        });
        Cookies.set("token", response.data.token);
        Cookies.set("role", response.data.role);
        Cookies.set("id", response.data.id);
        setLoading(false);
        toast.success("Login successful!");
        router.push("/dashboard");
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      // Catch block for handling errors
      toast.error(error?.response?.data?.message || "Login failed!");
    } finally {
      setLoading(false); // This runs regardless of success or failure
    }
  };

  // Fetch all users (admin-only)
  const getAllUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/user/users`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    try {
      const response = await axios.delete(`${BASE_URL}/api/user/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    }
  };

  const getAnalytics = async (token) => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/analytics`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    }
    catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch analytics");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        registerUser,
        loginUser,
        getAllUsers,
        deleteUser,
        getAnalytics,
        tokenLoading,
        user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
