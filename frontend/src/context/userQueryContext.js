"use client";
import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

//CREATE THE CONTEXT
const UserQueryContext = createContext();


//CUSTOM HOOK TO USE THE CONTEXT
export const useUserQueryContext = () => useContext(UserQueryContext);

// UserQueryProvider COMPONENT
export const UserQueryProvider = ({ children }) => {
  const [query, setQuery] = useState([]);
  const [loading, setLoading] = useState(false);

    // Add a property
    const addQuery = async (queryData) => {
        setLoading(true);
        try {
          const response = await axios.post(
            BASE_URL + "/api/query/add",
            queryData
          );
          console.log('response>>>>>>>>>',response)

          toast.success("Query sent successfully!");
        } catch (error) {
          console.log('erro>>>>>>',error)
          toast.error(error.response?.data?.message || "Failed to add property");
        } finally {
          setLoading(false);
        }
      };


  return (
    <UserQueryContext.Provider
      value={{
        query,
        loading,
        addQuery,
      }}
    >
      {children}
    </UserQueryContext.Provider>
  );
};
