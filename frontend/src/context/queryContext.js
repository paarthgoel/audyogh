"use client";
import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

//CREATE THE CONTEXT
const QueryContext = createContext();


//CUSTOM HOOK TO USE THE CONTEXT
export const useQueryContext = () => useContext(QueryContext);

// QueryProvider COMPONENT
export const QueryProvider = ({ children }) => {
  const [query, setQuery] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = Cookies.get('token')

    //FETCH QUERY
    const fetchQuery = async () => {
        setLoading(true);
        try {
          const response = await axios.get(
            BASE_URL + "/api/queries" ,{
                headers: {
                  Authorization: `Bearer ${token}`,
                },
            }
          );
          setQuery(response.data.queries)
        } catch (error) {
          console.log('erro>>>>>>',error)
          toast.error(error.response?.data?.message || "Failed to fetch query");
        } finally {
          setLoading(false);
        }
      };

      const updateQueryStatus = async (queryId, status="resolved") => {
        // let tempStatus = status === "resolved" ? "pending": "resolved"
        // console.log('tempstatus>>>>',tempStatus)
        setLoading(true);
        try {

          const response = await axios.put(
            `${BASE_URL}/api/query/${queryId}`,{status},
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          setQuery((prev) => {
            return prev.map((p) =>
              p._id === queryId ? { ...p,status } : p,
            );
          });
  
          fetchQuery()
          toast.success("Query status updated successfully!");
        } catch (error) {
          toast.error(
            error.response?.data?.message || "Failed to update query status",
          );
        } finally {
          setLoading(false);
        }
      };


  return (
    <QueryContext.Provider
      value={{
        query,
        loading,
        fetchQuery,
        updateQueryStatus
      }}
    >
      {children}
    </QueryContext.Provider>
  );
};
