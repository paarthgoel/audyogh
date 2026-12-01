"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
axios.defaults.baseURL = BASE_URL;
axios.defaults.headers.common["Authorization"] = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3NDViYTA1MDZhMzg3ODg4NzY5YzExNSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczMjY0ODAwOCwiZXhwIjoxNzM1MjQwMDA4fQ.EKO0lBgxWqUF57XNaUT1JYXR8ebvmcgej7O-rpuzSvM`;

interface Tab {
    _id: string;
    name: string;
    categories: { _id: string; name: string }[];
}

const PropertyTypes = () => {
    const [allTabs, setAllTabs] = useState<Tab[]>([]);
    const [newCategoryName, setNewCategoryName] = useState<{ [key: string]: string }>({});
    const [newTabName, setNewTabName] = useState<string>("");
    const [selectedTabId, setSelectedTabId] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch Tabs from Backend (Runs Once)
    useEffect(() => {
        fetchTabs();
    }, []);

    const fetchTabs = async () => {
        setError(null);
        try {
            const response = await axios.get("/api/tab/all");
            setAllTabs(response.data); // Update state with fetched tabs
            if (response.data.length > 0) {
                setSelectedTabId(response.data[0]._id); // Set default selected tab
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to fetch tabs.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (tabId: string) => {
        try {
            const response = await axios.post(`/api/tab/${tabId}/category/add`, {
                name: newCategoryName[tabId],
            });

            setAllTabs((prevTabs) =>
                prevTabs.map((tab) =>
                    tab._id === tabId ? { ...tab, categories: response.data.tab.categories } : tab
                )
            );
            setNewCategoryName((prev) => ({ ...prev, [tabId]: "" })); // Clear input for the current tab
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to add category.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCategory = async (tabId: string, categoryId: string) => {
        try {
            const response = await axios.delete(
                `/api/tab/${tabId}/category/${categoryId}/delete`
            );
            setAllTabs((prevTabs) =>
                prevTabs.map((tab) =>
                    tab._id === tabId ? { ...tab, categories: response.data.tab.categories } : tab
                )
            );
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to delete category.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddTab = async () => {
        try {
            const response = await axios.post("/api/tab/add", {
                name: newTabName,
            });

            setAllTabs((prevTabs) => [...prevTabs, response.data.tab]); // Add the new tab to the state
            setNewTabName(""); // Clear input after adding the tab
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to add tab.");
        }
    };

    const handleDeleteTab = async (tabId: string) => {
        try {
            await axios.delete(`/api/tab/${tabId}/delete`);
            setAllTabs((prevTabs) => prevTabs.filter((tab) => tab._id !== tabId)); // Remove tab from state
            if (selectedTabId === tabId) {
                setSelectedTabId(allTabs?.[1]._id); // Reset selected tab if it was deleted
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to delete tab.");
        }
    };

    return (
        <div className="p-6 bg-[#022d42] text-white max-h w-[800px]">
            <h1 className="text-2xl font-extrabold mb-6">Property Types</h1>
            {error && <p className="text-red-500 mb-4">{error}</p>}

            {loading ? (
                <p className="text-center text-lg font-medium">Loading...</p>
            ) : (
                <div className="space-y-6">
                    {/* Tab Navigation */}
                    {/* <div className="mb-6">
                        <input
                            type="text"
                            placeholder="New Tab Name"
                            value={newTabName}
                            onChange={(e) => setNewTabName(e.target.value)}
                            className="border border-gray-300 rounded-lg shadow-sm px-4 py-2 text-gray-700 w-full focus:outline-none focus:ring-2 focus:ring-[#022d42]"
                        />
                        <button
                            onClick={handleAddTab}
                            className="bg-white text-[#022d42] font-medium px-4 py-2 rounded-lg shadow-sm hover:shadow-lg transition-all mt-2 w-full"
                        >
                            Add New Tab
                        </button>
                    </div> */}
                    <div className="flex space-x-4 mb-6">
                        {allTabs.map((tab) => (
                            <div key={tab._id} className="flex items-center">
                                <button
                                    onClick={() => setSelectedTabId(tab._id)}
                                    className={`py-2 px-4 rounded-md ${selectedTabId === tab._id
                                        ? "bg-blue-500 text-white"
                                        : "bg-gray-300 text-gray-800"
                                        }`}
                                >
                                    {tab.name}
                                </button>

                            </div>
                        ))}
                    </div>

                    {/* Input to Add New Tab */}


                    {/* Categories of the Selected Tab */}
                    {allTabs
                        .filter((tab) => tab._id === selectedTabId)
                        .map((tab) => (
                            <div key={tab._id} className="bg-white text-gray-700 rounded-lg shadow-lg p-6">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-semibold">{tab.name}</h2>
                                    <button
                                        onClick={() => handleDeleteTab(tab._id)}
                                        className="ml-2 text-red-500 text-sm"
                                    >
                                        Delete
                                    </button>
                                </div>

                                <div className="mt-4">
                                    <h3 className="text-lg font-semibold">Categories:</h3>
                                    <ul className="list-disc ml-6 space-y-2 mt-2">
                                        {tab.categories?.map((category) => (
                                            <li key={category._id} className="flex justify-between items-center">
                                                <span>{category.name}</span>
                                                <button
                                                    onClick={() => handleDeleteCategory(tab._id, category._id)}
                                                    className="text-red-500 text-xs font-medium hover:underline"
                                                >
                                                    Delete
                                                </button>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="mt-4 flex flex-col items-start">
                                        <input
                                            type="text"
                                            placeholder="Add new category"
                                            value={newCategoryName[tab._id] || ""}
                                            onChange={(e) =>
                                                setNewCategoryName((prev) => ({
                                                    ...prev,
                                                    [tab._id]: e.target.value,
                                                }))
                                            }
                                            className="border border-gray-300 rounded-lg shadow-sm px-4 py-2 text-gray-700 w-full focus:outline-none focus:ring-2 focus:ring-[#022d42]"
                                        />
                                        <button
                                            onClick={() => handleAddCategory(tab._id)}
                                            className="bg-[#022d42] text-white font-medium px-4 py-2 rounded-lg shadow-sm hover:shadow-lg transition-all mt-2"
                                        >
                                            Add Category
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                </div>
            )}
        </div>
    );
};

export default PropertyTypes;
