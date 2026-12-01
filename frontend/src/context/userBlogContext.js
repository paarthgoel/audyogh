"use client";
import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

//CREATE THE CONTEXT
const UserBlogContext = createContext();


//CUSTOM HOOK TO USE THE CONTEXT
export const useUserBlogContext = () => useContext(UserBlogContext);

// UserBlogProvider COMPONENT
export const UserBlogProvider = ({ children }) => {
  const [blog, setBlog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [isHasMoreData, setIsHasMoreData] = useState(true);

  //FETCH ALL BLOGS
  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + "/api/blogs");
      setBlog(response.data.blogPosts);
      setIsHasMoreData(response.data.currentPage < response.data.totalPages);
      setLoading(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch Blog",
      );
    } finally {
      setLoading(false);
    }
  };

  //FETCH BLOG BY SLUG
  const getBlogBySlug = async (slug) => {
    setLoading(true);
    try {
      const response = await axios.get(BASE_URL + `/api/blog/${slug}`);
      return response?.data?.blogPost;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch blog",
      );
    } finally {
      setLoading(false);
    }
  };


  const reSetting = () => {
    console.log("Here we are resetting");
    setBlog([]);
    setCurrentPage(1);
    setIsHasMoreData(true);
  };

  return (
    <UserBlogContext.Provider
      value={{
        fetchBlogs,
        blog,
        getBlogBySlug,
        loading,
        isHasMoreData,
        currentPage,
        setCurrentPage,
        reSetting,
      }}
    >
      {children}
    </UserBlogContext.Provider>
  );
};
