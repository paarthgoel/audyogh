import React, { useState, useEffect } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";

interface Props {
    heading: string;
    id: string;
    width: string;
    clearAll: () => void;
    applyFilter: (selectedOption: string) => void;
    onClose: () => void;
}

const SearchComponent = ({
    heading,
    id,
    width,
    clearAll,
    applyFilter,
    onClose,
}: Props) => {
    const [searchFilter, setSearchFilter] = useState<string>("");
    const [selectedOption, setSelectedOption] = useState<string>("");
    const [options, setOptions] = useState<string[]>([]);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    interface PropertyResult {
        city?: string;
        country?: string;
        title?: string;
    }

    // Load recent searches from localStorage
    useEffect(() => {
        const storedSearches = localStorage.getItem("recentSearches");
        if (storedSearches) {
            const parsedSearches = JSON.parse(storedSearches);
            setRecentSearches(parsedSearches[id] || []);
        }
    }, [id]);

    // Save a search term to localStorage
    const saveRecentSearch = (search: string) => {
        const storedSearches = localStorage.getItem("recentSearches");
        const allSearches = storedSearches ? JSON.parse(storedSearches) : { location: [], name: [] };

        // Update the relevant type (location or name)
        allSearches[id] = [search, ...allSearches[id].filter((item: string) => item !== search)].slice(0, 5);

        // Save back to localStorage
        localStorage.setItem("recentSearches", JSON.stringify(allSearches));
        setRecentSearches(allSearches[id]);
    };

    // Clear all recent searches for the current type
    const clearAllHandler = () => {
        const storedSearches = localStorage.getItem("recentSearches");
        const allSearches = storedSearches ? JSON.parse(storedSearches) : { location: [], name: [] };

        // Clear only the searches for the current type
        allSearches[id] = [];
        localStorage.setItem("recentSearches", JSON.stringify(allSearches));
        setRecentSearches([]);
    };


    const fetchOptions = async (query: string) => {
        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/properties/searchproperty`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    cityCountry: id === "location" ? query : undefined,
                    title: id === "name" ? query : undefined,
                }),
            });
            const data = (await response.json()) as { results: PropertyResult[] };

            if (response.ok) {
                if (id === "location") {
                    const uniqueOptions = Array.from(
                        new Set(
                            data.results.map(
                                (res) => `${res.city || ""}${res.country ? `, ${res.country}` : ""}`.trim()
                            )
                        )
                    );
                    setOptions(uniqueOptions);
                } else {
                    const uniqueTitles = Array.from(new Set(data.results.map((res) => res.title || "")));
                    setOptions(uniqueTitles);
                }
            } else {
                setOptions([]);
            }
        } catch (error) {
            console.error("Error fetching options:", error);
            setOptions([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch options when the searchFilter changes
    useEffect(() => {
        if (searchFilter) fetchOptions(searchFilter);
    }, [searchFilter]);

    // Clear all selections and reset state
    // const clearAllHandler = () => {
    //     setSelectedOption("");
    //     setSearchFilter("");
    //     setOptions([]);
    //     setRecentSearches([]);
    //     localStorage.removeItem(`recentSearches_${id}`);
    //     clearAll();
    // };

    const handleApplyFilter = () => {
        if (selectedOption) {
            saveRecentSearch(selectedOption);
            applyFilter(selectedOption);
        }
    };
    const mainClass = `absolute top-full right-0 bg-white px-6 py-4 z-1000  rounded-3xl border border-basic shadow-[0px_0px_30px_rgba(0,0,0,0.04)]`;

    return (
        <div className={mainClass}>
            <div className="flex justify-between items-center border-b border-basic pb-3 mb-4">
                <h3 className="font-medium text-lg">{heading}</h3>
                <div onClick={onClose} className="cursor-pointer text-gray-500 hover:text-gray-800">
                    <FaTimes size={20} />
                </div>
            </div>

            <div className="flex items-center gap-3 rounded-full border border-basic px-4 py-2 mb-4">
                <FaSearch className="text-gray-500" />
                <input
                    type="text"
                    placeholder="Search..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full border-none bg-transparent outline-none placeholder-gray-400 text-sm"
                />
            </div>

            <div>
                <h4 className="font-medium text-sm mb-2">
                    {loading ? "Loading suggestions..." : searchFilter ? "Search suggestions" : "Recent searches"}
                </h4>
                <div className="flex flex-wrap gap-4">
                    {(searchFilter === "" ? recentSearches : options).map((item) => (
                        <label
                            key={item}
                            className="flex items-center gap-2 cursor-pointer text-sm"
                        >
                            <input
                                type="radio"
                                name="recent-search"
                                className="form-radio text-primary"
                                value={item}
                                checked={selectedOption === item}
                                onChange={() => setSelectedOption(item)}
                            />
                            {item}
                        </label>
                    ))}
                </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end mt-6">
                <button
                    className="text-sm text-gray-500 hover:underline mr-4"
                    onClick={clearAllHandler}
                >
                    Clear all
                </button>
                <button
                    className="text-black text-sm px-6 py-2"
                    onClick={handleApplyFilter}
                >
                    Apply
                </button>
            </div>
        </div>
    );
};

export default SearchComponent;
