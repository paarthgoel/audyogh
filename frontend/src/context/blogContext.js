"use client";
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const BlogContext = createContext();

export const useBlogContext = () => useContext(BlogContext);

export const BlogProvider = ({ children }) => {
  const token = Cookies.get("token");
  const [blog, setBlog] = useState([]);
  const [loading, setLoading] = useState(false);

  // FETCH ALL BLOGS
  const fetchBlog = async (queryParam) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/blogs", {
        params: queryParam,
      });
      setBlog(response.data.blogPosts);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch services");
    } finally {
      setLoading(false);
    }
  };

  // ADD NEW BLOG
  const addBlog = async (service) => {
    setLoading(true);
    try {
      const response = await axios.post(
        BASE_URL + "/api/blog/add",
        service,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Blog added successfully!");
      fetchBlog(); 
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add Blog");
    } finally {
      setLoading(false);
    }
  };

  // UPDATE AN  EXISTING BLOG
  const updateBlog = async (blog) => {
    setLoading(true);
    try {
      const response = await axios.put(
        BASE_URL + `/api/blog/${blog?.id}`,
        blog,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Blog updated successfully!");
      // setBlog((prevServices) =>
      //   prevServices.map((s) =>
      //     s._id === service.id ? { ...s, ...service } : s,
      //   ),
      // );
      fetchBlog()
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update service");
    } finally {
      setLoading(false);
    }
  };

  //PUBLISH A BLOG
  const publishBlog = async (serviceId) => {
    setLoading(true);
    try {
      const response = await axios.put(
        BASE_URL + "/api/service/publish",
        {
          id: serviceId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success("Service published successfully!");
      fetchBlog(); // Reload the services list
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to publish service");
    } finally {
      setLoading(false);
    }
  };

  
  //DELETE A BLOG
  const deleteBlog = async (id) => {
    setLoading(true);
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/service-categories/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setBlog((prevServices) =>
        prevServices.filter((service) => service._id !== id),
      );
      toast.success("Service deleted successfully!");
    } catch (error) {
      console.log("the error is ", error);
      toast.error(error.response?.data?.message || "Failed to delete service");
    } finally {
      setLoading(false);
    }
  };


  return (
    <BlogContext.Provider
      value={{
        blog,
        loading,
        addBlog,
        updateBlog,
        publishBlog,
        fetchBlog,
        deleteBlog,
      }}
    >
      {children}
    </BlogContext.Provider>
  );
};
