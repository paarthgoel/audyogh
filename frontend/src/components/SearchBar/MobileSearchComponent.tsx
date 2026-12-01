"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { FaChevronDown } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import axios from "axios";
import { IndustrialParkType } from "@/testdata/site-data";

interface Props {
  onClose: () => void;
}

const MobileSearchComponent = ({ onClose }: Props) => {
  const [searchInput, setSearchInput] = useState<string>("");
  const [nameSearchInput, setNameSearchInput] = useState<string>("");
  const [industrialParkTypeInput, setIndustrailParkTypeInput] = useState<string>("");
  const [focusedInput, setFocusedInput] = useState<"city" | "name" | null>(null);
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [nameOptions, setNameOptions] = useState<string[]>([]);
  const [industrialParkTypeOptions, setIndustrailParkTypeOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<{ [key: string]: string[] }>({
    location: [],
    name: [],
  });

  const Router = useRouter();

  // Load recent searches from localStorage
  useEffect(() => {
    const storedSearches = localStorage.getItem("recentSearches");
    if (storedSearches) {
      setRecentSearches(JSON.parse(storedSearches));
    }
  }, []);

  // Update recent searches for a specific type
  const updateRecentSearches = (type: "location" | "name", value: string) => {
    const storedSearches = localStorage.getItem("recentSearches");
    const allSearches = storedSearches ? JSON.parse(storedSearches) : { location: [], name: [] };

    // Update the relevant type (location or name)
    allSearches[type] = [value, ...allSearches[type].filter((item: string) => item !== value)].slice(0, 5);

    // Save back to localStorage
    localStorage.setItem("recentSearches", JSON.stringify(allSearches));
    setRecentSearches(allSearches);
  };


  const fetchCitySuggestions = async (query: string) => {
    setLoading(true);
    if (query === "") {
      setCityOptions([]);
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/properties/searchproperty`,
        { cityCountry: query },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      const results = response.data.results as { city?: string; country?: string }[];
      const uniqueCityOptions = Array.from(
        new Set(
          results.map(
            (res) => `${res.city || ""}${res.country ? `, ${res.country}` : ""}`.trim()
          )
        )
      );
      setCityOptions(uniqueCityOptions);
    } catch (error) {
      console.error("Error fetching city suggestions:", error);
      setCityOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchNameSuggestions = async (query: string) => {
    setLoading(true);
    if (query === "") {
      setNameOptions([]);
      setLoading(false);
      return;
    }
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/properties/searchproperty`,
        { title: query },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      setNameOptions(response.data.results.map((res: any) => res.title));
    } catch (error) {
      console.error("Error fetching name suggestions:", error);
      setNameOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchIndustrailParkOptions = async (query: string) => {
    setLoading(true);
    if (query === "") {
      setIndustrailParkTypeOptions([]);
      setLoading(false);
      return;
    }
    const uniquePark = IndustrialParkType.filter((item, index) => item.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
    setIndustrailParkTypeOptions(uniquePark);
    setLoading(false);
  };

  const handleSearch = () => {
    const locationParts = searchInput.split(", ");
    const query: { [key: string]: string } = {};

    if (searchInput !== "" && locationParts.length === 1) {
      query["country"] = locationParts[0];
    } else if (searchInput !== "" && locationParts.length > 1) {
      query["city"] = locationParts[0];
      query["country"] = locationParts[1];
    }

    if (nameSearchInput !== "") {
      query["title"] = nameSearchInput;
    }
    if (industrialParkTypeInput !== "") {
      query["parkType"] = industrialParkTypeInput;
    }

    if (searchInput) updateRecentSearches("location", searchInput);
    if (nameSearchInput) updateRecentSearches("name", nameSearchInput);


    onClose();
    const url = `/listing?${new URLSearchParams(query).toString()}`;
    Router.push(url);
  };

  useEffect(() => {
    setIndustrailParkTypeOptions(IndustrialParkType)
  }, [])


  return (
    <div className="w-full h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="px-4 py-2 border-b flex items-center justify-between h-[56px]">
        <h2 className="text-[16px] leading-[17.92px] font-medium">Search</h2>
        <RxCross2 className="h-6 w-6" onClick={onClose} />
      </div>

      <div className="p-4 relative">
        {/* Search by city/country */}
        <div className="flex h-[52px] rounded-full p-4 w-full bg-[#FFFFFF] border-[1.5px] border-[#EDF0EF] items-center justify-start gap-2 mb-4">
          <input
            type="text"
            value={searchInput}
            onFocus={() => {
              setFocusedInput("city");
              if (searchInput) fetchCitySuggestions(searchInput);
            }}
            onBlur={() => setFocusedInput(null)}
            onChange={(e) => {
              setSearchInput(e.target.value);
              fetchCitySuggestions(e.target.value);
            }}
            placeholder="Search by city/country"
            className="w-full border-none bg-transparent pl-2 outline-none placeholder:font-normal"
          />
          <FaChevronDown className="text-[#9B9EA6]" />
        </div>

        {focusedInput === "city" && (
          <div className="px-4 mt-2">
            <h3 className="text-sm text-gray-500 font-medium">
              {searchInput ? "Suggested Searches" : "Recent Searches"}
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-y-2">
              {loading
                ? "Loading..."
                : cityOptions.length > 0
                  ? cityOptions.map((city, index) => (
                    <label
                      key={index}
                      className="flex items-center text-sm text-gray-700 cursor-pointer"
                      onMouseDown={() => setSearchInput(city)}
                    >
                      <input
                        type="radio"
                        name="suggestedSearch"
                        className="mr-2 accent-blue-500"
                        checked={searchInput === city}
                      />
                      {city}
                    </label>
                  ))
                  : recentSearches["location"].map((item, index) => (
                    <label
                      key={index}
                      className="flex items-center gap-2 cursor-pointer text-sm"
                      onMouseDown={() => setSearchInput(item)}
                    >
                      <input
                        type="radio"
                        name="recent-city-search"
                        className="form-radio text-primary"
                        checked={searchInput === item}
                      />
                      {item}
                    </label>
                  ))}
            </div>
          </div>
        )}

        {/* Search by name */}
        <div className="flex h-[52px] rounded-full p-4 w-full bg-[#FFFFFF] border-[1.5px] border-[#EDF0EF] items-center justify-start gap-2 mt-4">
          <input
            type="text"
            value={nameSearchInput}
            onChange={(e) => {
              setNameSearchInput(e.target.value);
              fetchNameSuggestions(e.target.value);
            }}
            onFocus={() => {
              setFocusedInput("name");
              if (nameSearchInput) fetchCitySuggestions(nameSearchInput);
            }}
            onBlur={() => setFocusedInput(null)}
            placeholder="Search by name"
            className="w-full border-none bg-transparent pl-2 outline-none placeholder:font-normal"
          />
          <FaChevronDown className="text-[#9B9EA6]" />
        </div>

        {
          focusedInput === "name" && (<div className="px-4 mt-2">
            <h3 className="text-sm font-medium">
              {nameSearchInput ? "Suggested Searches" : "Recent Searches"}
            </h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {loading
                ? "Loading..."
                : nameOptions.length > 0
                  ? nameOptions.map((tag, index) => (
                    <label
                      key={index}
                      className="flex items-center text-sm text-gray-700 cursor-pointer"
                      onMouseDown={() => setNameSearchInput(tag)}
                    >
                      <input
                        type="radio"
                        name="suggestedSearch"
                        className="mr-2 accent-blue-500"
                        checked={nameSearchInput === tag}
                        readOnly
                      />
                      {tag}
                    </label>
                  ))
                  : recentSearches["name"].map((item, index) => (
                    <label
                      key={index}
                      className="flex items-center gap-2 cursor-pointer text-sm"
                      onMouseDown={() => setNameSearchInput(item)}
                    >
                      <input
                        type="radio"
                        name="recent-search"
                        className="form-radio text-primary"
                        value={item}
                        checked={nameSearchInput === item}
                        onChange={() => setNameSearchInput(item)}
                      />
                      {item}
                    </label>
                  ))}
            </div>
          </div>)
        }

      </div>

      {/* Footer */}
      <div className="mt-auto px-4 py-3">
        <button
          className="w-full flex items-center justify-center gap-3 bg-[#074A6A] border border-[#074A6A] text-white py-2 rounded-70 text-sm leading-[15.68px] font-normal h-[36px]"
          onClick={handleSearch}
        >
          <CiSearch />
          Search
        </button>
      </div>
    </div>
  );
};

export default MobileSearchComponent;
