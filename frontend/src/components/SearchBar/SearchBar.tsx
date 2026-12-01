import React, { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaSearch, FaTimes } from "react-icons/fa";
import useOutsideClick from "@/utils/useOutsideClick";
import { useRouter } from "next/navigation";
import { setFips } from "node:crypto";
import { useUserPropertyContext } from "@/context/UserPropertyContext";
import Image from "next/image";
import { error } from "node:console";
import { IndustrialParkType } from "@/testdata/site-data";

export interface SearchBarProps {
  height: number;
  icon_size: number;
}

const SearchBar = ({ height, icon_size }: SearchBarProps) => {
  const [isSearchComponentOpen, setIsSearchComponentOpen] = useState(false);
  const [searchInput, setSearchInput] = useState<string>("");
  const [nameSearchInput, setNameSearchInput] = useState<string>("");
  const [industrialParkSearch, setIndustrialParkSearch] = useState<string>("");
  const [currentSearchType, setCurrentSearchType] = useState<"location" | "name" | "industrialParkType">("location");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [searchByName, setSearchByName] = useState<string>("");
  const [searchByIndustrialPark, setSearchByIndustrialPark] = useState<string>("");

  const searchComponentRef = useRef<HTMLDivElement>(null);

  const Router = useRouter();

  // Close SearchComponent on outside click
  useOutsideClick(searchComponentRef, () => setIsSearchComponentOpen(false))


  const handleApplyFilter = (selectedOption: string) => {
    if (currentSearchType === "location") {
      setSearchInput(selectedOption);
      setSearchFilter(selectedOption)
    }
    else if(currentSearchType === "name") {
      setNameSearchInput(selectedOption);
      setSearchByName(selectedOption)
    }
    setIsSearchComponentOpen(false);
  };


  const handleSearch = () => {
    const something = searchInput.split(", ");

    const query: { [key: string]: string } = {

    }

    if (searchInput !== "" && something.length === 1) {
      query['country'] = something[0]
    }
    else if (searchInput !== "" && something.length > 1) {
      query['city'] = something[0]
      query['country'] = something[1]
    }

    if (nameSearchInput !== "") {

      query['title'] = nameSearchInput
    }
    if (searchByIndustrialPark !== "") {
      query['parkType'] = searchByIndustrialPark;
    }

    const url = `/listing?${new URLSearchParams(query).toString()}`
    Router.push(url)

  }


  return (
    <div
      className="relative hidden w-[660] items-center justify-start rounded-[120px] border border-basic pl-3 lg:flex"
      style={{ height: `${height}px` }}
    >
      <div
        className="flex h-full w-[220px] items-center justify-start gap-2"
        onClick={() => {
          setCurrentSearchType("location");
          setIsSearchComponentOpen(true);
        }}
      >
        <input
          type="text"
          placeholder="Search by city/country"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          className="w-full border-none bg-transparent pl-2 outline-none placeholder:font-banana placeholder:font-normal"
        />
        {/* <FaChevronDown /> */}
      </div>
      <div className="mx-2 h-[50%] w-[1px] bg-[#BDD4E7] "></div>
      <div
        className="flex h-full w-[220px] items-center justify-start gap-2"
        onClick={() => {
          setCurrentSearchType("name");
          setIsSearchComponentOpen(true);
        }}
      >
        <input
          type="text"
          value={searchByName}
          placeholder="Search by park name & type"
          onChange={(e) => setSearchByName(e.target.value)}
          className="w-full border-none bg-transparent pl-2 outline-none"
        />
        {/* <FaChevronDown /> */}
      </div>

      <div
        className="ml-auto mr-1 flex items-start justify-center rounded-full bg-cta-darker transition-all duration-300 ease-in-out hover:shadow-[0_0_4px_5px_rgba(2,45,66,0.5)] cursor-pointer"
        onClick={handleSearch}
        style={{ width: `${icon_size}px`, height: `${icon_size}px` }}
      >
        <FaSearch className="m-auto h-4 w-4 text-white " />
      </div>

      {isSearchComponentOpen && (
        <div className="absolute top-[100%] w-full right-0 z-50" ref={searchComponentRef}>
          <SearchComponent
            heading={
              currentSearchType === "location"
                ? "Search by Location"
                : currentSearchType === "name"
                  ? "Search by Name"
                  : "Search by Park Type"
            }
            id={currentSearchType}
            width="100%"
            clearAll={() => console.log("Clear All")}
            applyFilter={handleApplyFilter}
            onClose={() => setIsSearchComponentOpen(false)}
            searchFilter={
              currentSearchType === "location"
                ? searchFilter
                : currentSearchType === "name"
                  ? searchByName
                  : searchByIndustrialPark
            }
          />
        </div>
      )}
    </div>

  );
};

interface Props {
  heading: string;
  id: string;
  width: string;
  clearAll: () => void;
  applyFilter: (selectedOption: string) => void;
  onClose: () => void;
  searchFilter: string;
}

const SearchComponent = ({
  heading,
  id,
  width,
  clearAll,
  applyFilter,
  onClose,
  searchFilter,
}: Props) => {
  // const [searchFilter, setSearchFilter] = useState<string>("");
  const { properties, fetchProperties } = useUserPropertyContext();
  const [industrialPark, setIndustrialPark] = useState<Property | null>(null);
  const [serviceDropdown, setServiceDropdown] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [options, setOptions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  console.log('id>>>', id)

  interface PropertyResult {
    city?: string;
    country?: string;
    title?: string;
  }

  useEffect(() => {
    fetchProperties()
  }, [])

  // Load recent searches from localStorage
  useEffect(() => {
    const storedSearches = localStorage.getItem("recentSearches");
    if (storedSearches) {
      const parsedSearches = JSON.parse(storedSearches);
      setRecentSearches(parsedSearches[id] || []);
    }
  }, [id]);




  const handleIndustrialParkSelect = (value: any) => {
    setIndustrialPark(value);
    setServiceDropdown(false);
  };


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
          // IndustrialParkType: id === 'industrialParkType' ? query : undefined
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
        } else if (id === 'name') {
          const uniqueTitles = Array.from(new Set(data.results.map((res) => res.title || "")));
          setOptions(uniqueTitles);
        }
        else {
          const uniquePark = IndustrialParkType.filter((item, index) => item.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
          setOptions(uniquePark);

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






  const handleServiceDropdownToggle = () => {
    setServiceDropdown(!serviceDropdown);
  };

  const handleApplyFilter = () => {
    if (selectedOption) {
      if (id === 'industrialParkType') {

      }
      else {
        saveRecentSearch(selectedOption);
      }
      applyFilter(selectedOption);
    }
  };
  console.log('options>>>>', options);
  const mainClass = `absolute top-full right-0 bg-white px-6 py-4 z-1000 w-full  rounded-3xl border border-basic shadow-[0px_0px_30px_rgba(0,0,0,0.04)]`;

  return (
    <div className={mainClass}>
      <div className="flex justify-between items-center border-b border-basic pb-3 mb-4">
        <h3 className="font-medium text-lg">{heading}</h3>
        <div onClick={onClose} className="cursor-pointer text-gray-500 hover:text-gray-800">
          <FaTimes size={20} />
        </div>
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


interface Property {
  id: number;
  title: string;
}

interface Errors {
  industrialPark?: string;
}

interface IndustrialParkDropdownProps {
  properties: Property[];
  industrialPark: Property | null;
  setIndustrialPark: (park: Property | null) => void;
}

const IndustrialParkDropdown: React.FC<IndustrialParkDropdownProps> = ({
  properties,
  industrialPark,
  setIndustrialPark,
}) => {
  const [serviceDropdown, setServiceDropdown] = useState<boolean>(false);

  const handleServiceDropdownToggle = () => {
    setServiceDropdown(!serviceDropdown);
  };

  const handleIndustrialParkSelect = (property: Property) => {
    setIndustrialPark(property);
    setServiceDropdown(false);
  };

  return (
    <div>
      <div
        onClick={handleServiceDropdownToggle}
        className="flex cursor-pointer items-center justify-between rounded-md border bg-white p-3 text-gray-700"
      >
        <div className="relative h-5 w-5">
          <Image src={"/Arrow-down-simple.svg"} fill alt="arrow down simple" />
        </div>
      </div>
      {serviceDropdown && (
        <div className="left-0 top-full z-20 mt-2 flex-col gap-2 w-full rounded-lg bg-white p-4 shadow-[0_0_5px_rgba(0,0,0,0.2)] xl:flex">
          {properties.length === 0 ? (
            <div className="text-gray-500">No parks found</div>
          ) : (
            properties.map((property) => (
              <div
                key={property.id}
                onClick={() => handleIndustrialParkSelect(property)}
                className="cursor-pointer font-bold text-black transition-all duration-300 ease-in-out hover:scale-[101%]"
              >
                {property.title}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
