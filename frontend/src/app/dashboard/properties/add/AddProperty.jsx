import React, { useEffect, useState, useRef } from "react";
import { usePropertyContext } from "@/context/PropertyContext";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { z } from "zod";
import { useAmenityContext } from "@/context/AmenityContext";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { useSchemaContext } from "@/context/SchemaContext";
import { useNavbarTabContext } from "@/context/NavbarTabContext";
import { usePropertyFilterOptionContext } from "@/context/FilterOptionContext";
import Image from "next/image";
import { FaArrowLeftLong } from "react-icons/fa6";
import { capitalizeWords } from "@/utils/stringFunctions";
import {
  IndustrialParkType,
  plotSizeOptions,
  greenRatingOptions,
  categoryOfIndustriesOptions,
  parkAreaUnitOptions,
  parkOwnershipOptions,
} from "@/testdata/site-data";
import UploadImageComp from "@/components/atoms/UploadImageComp";


const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const DashBoardInput = ({
  label,
  value,
  onChange,
  error,
  placeholder,
  required = false,
  type = "text",
  minLength,
  maxLength
}) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-gray-300 p-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      required={required}
      placeholder={placeholder}
      maxLength={maxLength}
      minLength={minLength}
    />
    {error && <p className="text-sm text-red-500">{error}</p>}
  </div>
);

const DropdownSelect = ({
  label,
  value,
  onChange,
  options,
  error,
  multiple = false,
  keyValuePair = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredOptions = options?.filter((option) => {
    const searchString = searchTerm.toLowerCase();
    if (keyValuePair) {
      return option.value.toLowerCase().includes(searchString);
    }
    return option.toLowerCase().includes(searchString);
  });

  const handleInputClick = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (option) => {
    if (multiple) {
      onChange((prevValue) => {
        const newValue = Array.isArray(prevValue) ? prevValue : [];
        const compareValue = keyValuePair ? option.key : option;
        return newValue.includes(compareValue)
          ? newValue.filter((item) => item !== compareValue)
          : [...newValue, compareValue];
      });
      if (!multiple) setIsOpen(false);
    } else {
      onChange(keyValuePair ? option.key : option);
      setIsOpen(false);
    }
    setSearchTerm("");
  };

  const getDisplayValue = () => {
    if (!value) return "";
    if (multiple) {
      if (keyValuePair) {
        return Array.isArray(value)
          ? value
            .map((key) => options.find((opt) => opt.key === key)?.value)
            .filter(Boolean)
            .join(", ")
          : "";
      }
      return Array.isArray(value) ? value.join(", ") : "";
    }
    if (keyValuePair) {
      const selectedOption = options.find((opt) => opt.key === value);
      return selectedOption ? selectedOption.value : "";
    }
    return value;
  };

  return (
    <div className="relative space-y-1" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClick={handleInputClick}
          placeholder={getDisplayValue() || `Search ${label.toLowerCase()}...`}
          className="w-full rounded-md border border-gray-300 p-2 pr-10 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <Image
            src="/Arrow-down-simple.svg"
            width={20}
            height={20}
            alt="arrow down"
          />
        </div>
      </div>
      {isOpen && filteredOptions.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-300 bg-white shadow-lg">
          {filteredOptions.map((option, index) => (
            <li
              key={index}
              onClick={() => handleOptionClick(option)}
              className={`cursor-pointer p-2 hover:bg-gray-100 ${multiple &&
                Array.isArray(value) &&
                (keyValuePair
                  ? value.includes(option.key)
                  : value.includes(option))
                ? "bg-blue-100"
                : ""
                }`}
            >
              {keyValuePair ? option.value : option}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
};

const MultiSelect = ({ label, value, onChange, options, error }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleToggle = (option) => {
    onChange((prevValue) => {
      const newValue = Array.isArray(prevValue) ? prevValue : [];
      return newValue.includes(option)
        ? newValue.filter((item) => item !== option)
        : [...newValue, option];
    });
  };

  return (
    <div className="relative space-y-1" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClick={() => setIsOpen(!isOpen)}
          placeholder={
            value.length > 0
              ? `${value.length} selected`
              : `Select ${label.toLowerCase()}...`
          }
          className="w-full rounded-md border border-gray-300 p-2 pr-10 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <Image
            src="/Arrow-down-simple.svg"
            width={20}
            height={20}
            alt="arrow down"
          />
        </div>
      </div>
      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-300 bg-white shadow-lg">
          <div className="p-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-md border border-gray-300 p-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <ul className="max-h-60 overflow-auto">
            {filteredOptions.map((option, index) => (
              <li
                key={index}
                onClick={() => handleToggle(option)}
                className="flex cursor-pointer items-center p-2 hover:bg-gray-100"
              >
                <input
                  type="checkbox"
                  checked={value.includes(option)}
                  onChange={() => { }}
                  className="mr-2"
                />
                {option}
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
};

const AddProperty = ({ onClose }) => {
  const router = useRouter();
  const { addProperty } = usePropertyContext();
  const { amenities: availableAmenities, fetchAmenities } = useAmenityContext();
  const { schemas, fetchPropertySchema } = useSchemaContext();
  const { tabs, fetchTabs } = useNavbarTabContext();
  const { filterOptions, fetchOptions } = usePropertyFilterOptionContext();

  useEffect(() => {
    fetchAmenities();
    fetchPropertySchema();
    fetchTabs();
    fetchOptions();
  }, []);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [amenitiesData, setAmenitiesData] = useState([]);
  const [logo, setLogo] = useState("");
  const [brochure, setBrochure] = useState([]);
  const [incentives, setIncentives] = useState([]);
  const [greenRating, setGreenRating] = useState([]);
  const [categoryOfIndustries, setCategoryOfIndustries] = useState([]);
  const [parkArea, setParkArea] = useState("");
  const [parkOwnership, setParkOwnership] = useState(null);
  const [parkAreaUnit, setParkAreaUnit] = useState(null);
  const [plotSize, setPlotSize] = useState([]); // Updated: Initialize parkType as an array
  const [nearestHighway, setNearestHighway] = useState("");
  const [nearestRailway, setNearestRailway] = useState("");
  const [nearestAirport, setNearestAirport] = useState("");
  const [nearestSeaPort, setNearestSeaPort] = useState("");
  const [nearestHighwayDistance, setNearestHighwayDistance] = useState("");
  const [nearestRailwayDistance, setNearestRailwayDistance] = useState("");
  const [nearestAirportDistance, setNearestAirportDistance] = useState("");
  const [nearestSeaPortDistance, setNearestSeaPortDistance] = useState("");
  const [nearestCity, setNearestCity] = useState("");
  const [nearestCityDistance, setNearestCityDistance] = useState("");
  const [mainImage, setMainImage] = useState("");
  const [images, setImages] = useState([]);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [schemasFields, setSchemasFields] = useState({});
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [subCategories, setSubCategories] = useState([]);
  const [parkType, setParkType] = useState([]); // Updated: Initialize parkType as an array
  const [selectedFacilities, setSelectedFacilities] = useState([]);

  // Search terms for dropdowns
  // Removed search terms as they are now handled within DropdownSelect and MultiSelect components

  // Form errors state
  const [errors, setErrors] = useState({});

  // Zod validation schema
  const propertySchema = z.object({
    title: z.string().min(1, "Title is required"),
    slug: z.string().min(1, "Slug is required"),
    description: z.string().min(1, "Description is required"),
    address: z.string().min(1, "Address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    country: z.string().min(1, "Country is required"),
    postalCode: z.string().min(1, "Postal code is required"),
    lat: z.string().min(1, "Latitude is required"),
    lng: z.string().min(1, "Longitude is required"),
    contactName: z.string().min(1, "Contact name is required"),
    contactPhone: z.string().min(1, "Contact phone is required"),
    contactEmail: z
      .string()
      .email("Invalid email")
      .min(1, "Contact email is required"),
    mainImage: z.string().min(1, "Main image URL is required"),
    images: z.array(z.string()).min(1, "At least one image is required"),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("submitting");
    const formData = {
      title,
      slug,
      description,
      price,
      address,
      city,
      state,
      country,
      postalCode,
      lat,
      lng,
      contactName,
      contactPhone,
      contactEmail,
      amenities: amenitiesData,
      mainImage,
      images,
      isBestSeller,
      category,
      subCategory,
      parkType, // Updated: Include parkType in formData
      logo,
      brochure,
      incentives,
      greenRating,
      categoryOfIndustries,
      parkArea,
      parkOwnership,
      parkAreaUnit,
      plotSize,
      nearestHighway,
      nearestRailway,
      nearestAirport,
      nearestSeaPort,
      nearestHighwayDistance,
      nearestRailwayDistance,
      nearestAirportDistance,
      nearestSeaPortDistance,
      nearestCity,
      nearestCityDistance,
    };
    console.log("fresh data", formData);

    try {
      propertySchema.parse(formData);

      const newProperty = {
        ...formData,
        details: {
          otherDetails: selectedFacilities.reduce((acc, facility) => {
            if (acc[facility.filter]) {
              acc[facility.filter].push(facility.filterValue);
            } else {
              acc[facility.filter] = [facility.filterValue];
            }
            return acc;
          }, {}),
          selectedDetails: selectedFacilities,
          ...schemasFields,
        },
      };

      await addProperty(newProperty);
      toast.success("Property added successfully!");
      onClose();
    } catch (error) {
      console.log("error", error);
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.reduce((acc, curr) => {
          acc[curr.path[0]] = curr.message;
          return acc;
        }, {});
        setErrors(formattedErrors);
      } else {
        console.error("Unexpected error: ", error);
      }
    }
  };

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setSubCategory(""); // Reset subcategory when category changes
  };

  useEffect(() => {
    if (category) {
      const findTab = tabs.find((tab) => tab.name === category);
      setSubCategories(findTab?.categories || []);
    } else {
      setSubCategories([]);
    }
  }, [category, tabs]);

  useEffect(() => {
    setSlug(title.toLowerCase().replace(/\s+/g, "-"));
  }, [title]);

  const handleSchemaChange = (field, value) => {
    setSchemasFields((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAmenityChange = (amenityId) => {
    setAmenitiesData((prev) =>
      prev.includes(amenityId)
        ? prev.filter((id) => id !== amenityId)
        : [...prev, amenityId],
    );
  };

  const handleFacilityChange = (facility) => {
    setSelectedFacilities((prev) =>
      prev.some((f) => f._id === facility._id)
        ? prev.filter((f) => f._id !== facility._id)
        : [...prev, facility],
    );
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer transition-transform hover:scale-105"
          onClick={onClose}
        />
        <h1 className="text-3xl font-semibold text-gray-800">Add Property</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Basic Info</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DashBoardInput
              label="Property Title"
              value={title}
              onChange={setTitle}
              error={errors.title}
              placeholder="Eg: Industrial Park"
              required
            />
            <DashBoardInput
              label="Slug"
              value={slug}
              onChange={setSlug}
              error={errors.slug}
              placeholder="industrial-park"
              required
            />
            <DashBoardInput
              label="Price"
              type="number"
              value={price}
              onChange={setPrice}
              error={errors.price}
              placeholder="1000"
            />
            {/* <DashBoardInput label="Logo URL" value={logo} onChange={setLogo} /> */}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Images</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Logo</h1>
              <UploadImageComp setImages={setLogo} />
            </div>
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Main Image</h1>
              <UploadImageComp setImages={setMainImage} />
            </div>
            {/* <DashBoardInput
              label="Main Image URL"
              value={mainImage}
              onChange={setMainImage}
              error={errors.mainImage}
              required
            /> */}

            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Additional Photos</h1>
              <UploadImageComp setImages={setImages} selectMultiple={true} currentData={images}/>
            </div>
            {/* <DashBoardInput
              label="Additional Images (comma-separated URLs)"
              value={images.join(", ")}
              onChange={(value) =>
                setImages(value.split(",").map((img) => img.trim()))
              }
              error={errors.images}
            /> */}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Location</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DashBoardInput
              label="Address"
              value={address}
              onChange={setAddress}
              error={errors.address}
              placeholder={"Eg: 123, Industrial Park"}
              required
            />
            <DashBoardInput
              label="City"
              value={city}
              onChange={setCity}
              error={errors.city}
              placeholder={"Eg: New York"}
              required
            />
            <DashBoardInput
              label="State"
              value={state}
              onChange={setState}
              error={errors.state}
              placeholder={"Eg: New York"}
              required
            />
            <DashBoardInput
              label="Country"
              value={country}
              onChange={setCountry}
              error={errors.country}
              placeholder={"Eg: United States"}
              required
            />
            <DashBoardInput
              label="Postal Code"
              value={postalCode}
              onChange={setPostalCode}
              error={errors.postalCode}
              placeholder={"Eg: 12345"}
              required
            />
            <DashBoardInput
              label="Latitude"
              value={lat}
              onChange={setLat}
              error={errors.lat}
              placeholder={"Eg: 40.7128"}
              required
            />
            <DashBoardInput
              label="Longitude"
              value={lng}
              onChange={setLng}
              error={errors.lng}
              placeholder={"Eg: -74.0060"}
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Description</h2>
          <ReactQuill
            value={description}
            onChange={setDescription}
            className="h-40"
            theme="snow"
          />
          {errors.description && (
            <p className="text-sm text-red-500">{errors.description}</p>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700 sm:mt-[6rem] lg:mt-[4rem]">
            Contact Details
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <DashBoardInput
              label="Contact Name"
              value={contactName}
              onChange={setContactName}
              error={errors.contactName}
              placeholder={"Eg: John Doe"}
              required
            />
            <DashBoardInput
              label="Contact Phone"
              value={contactPhone}
              onChange={setContactPhone}
              error={errors.contactPhone}
              placeholder={"Eg: 1234567890"}
              required
              maxLength={'10'}
              minLength={'10'}
              
            />
            <DashBoardInput
              label="Contact Email"
              value={contactEmail}
              onChange={setContactEmail}
              error={errors.contactEmail}
              placeholder={"Eg: john@gmail.com"}
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">
            Category & Subcategory
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <DropdownSelect
              label="Category"
              value={category}
              onChange={handleCategoryChange}
              options={tabs.map((tab) => tab.name)}
              error={errors.category}
            />
            <DropdownSelect
              label="Subcategory"
              value={subCategory}
              onChange={setSubCategory}
              options={subCategories.map((subCat) => subCat.name)}
              error={errors.subCategory}
              dependent={true}
            />
            <MultiSelect
              label="Park Type"
              value={parkType}
              onChange={setParkType}
              options={IndustrialParkType}
              error={errors.parkType}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Amenities</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Available Amenities
              </label>
              <div className="mt-1 max-h-60 overflow-y-auto rounded-md border border-gray-300 p-2">
                {availableAmenities.map((amenity) => (
                  <div key={amenity._id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={amenity._id}
                      checked={amenitiesData.includes(amenity._id)}
                      onChange={() => handleAmenityChange(amenity._id)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label
                      htmlFor={amenity._id}
                      className="ml-2 block text-sm text-gray-900"
                    >
                      {amenity.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Selected Amenities
              </label>
              <div className="mt-1 flex flex-wrap gap-2">
                {amenitiesData.map((amenityId) => {
                  const amenity = availableAmenities.find(
                    (a) => a._id === amenityId,
                  );
                  return (
                    <span
                      key={amenityId}
                      className="inline-flex items-center rounded-full bg-blue-100 px-3 py-0.5 text-sm font-medium text-blue-800"
                    >
                      {amenity?.name}
                      <button
                        type="button"
                        onClick={() => handleAmenityChange(amenityId)}
                        className="ml-1 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:bg-blue-500 focus:text-white focus:outline-none"
                      >
                        <span className="sr-only">Remove amenity</span>
                        <svg
                          className="h-2 w-2"
                          stroke="currentColor"
                          fill="none"
                          viewBox="0 0 8 8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeWidth="1.5"
                            d="M1 1l6 6m0-6L1 7"
                          />
                        </svg>
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Facilities</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Available Facilities
              </label>
              <div className="mt-1 max-h-60 overflow-y-auto rounded-md border border-gray-300 p-2">
                {filterOptions.map((facility) => (
                  <div key={facility._id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={facility._id}
                      checked={selectedFacilities.some(
                        (f) => f._id === facility._id,
                      )}
                      onChange={() => handleFacilityChange(facility)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label
                      htmlFor={facility._id}
                      className="ml-2 block text-sm text-gray-900"
                    >
                      {facility.filterValue}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Selected Facilities
              </label>
              <div className="mt-1 flex flex-wrap gap-2">
                {selectedFacilities.map((facility) => (
                  <span
                    key={facility._id}
                    className="inline-flex items-center rounded-full bg-green-100 px-3 py-0.5 text-sm font-medium text-green-800"
                  >
                    {facility.filterValue}
                    <button
                      type="button"
                      onClick={() => handleFacilityChange(facility)}
                      className="ml-1 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-green-400 hover:bg-green-200 hover:text-green-500 focus:bg-green-500 focus:text-white focus:outline-none"
                    >
                      <span className="sr-only">Remove facility</span>
                      <svg
                        className="h-2 w-2"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 8 8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeWidth="1.5"
                          d="M1 1l6 6m0-6L1 7"
                        />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">
            Additional Details
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Brochures</h1>
              <UploadImageComp setImages={setBrochure} selectMultiple={true} acceptType="pdf" />
            </div>
            {/* <DashBoardInput
              label="Brochure URLs (comma-separated)"
              value={brochure}
              onChange={(value) =>
                setBrochure(value.split(",").map((url) => url.trim()))
              }
            /> */}
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Subsidies & Incentives</h1>
              <UploadImageComp setImages={setIncentives} selectMultiple={true} acceptType="pdf" />
            </div>
            {/* <DashBoardInput
              label="Subsidies & Incentives URLs (comma-separated)"
              value={incentives}
              onChange={(value) =>
                setIncentives(value.split(",").map((item) => item.trim()))
              }
            /> */}
            <DropdownSelect
              label="Green Rating"
              value={greenRating}
              onChange={setGreenRating}
              options={greenRatingOptions}
              error={errors.greenRating}
              keyValuePair={true}
              multiple={true}
            />
            <DropdownSelect
              label="Category of Industries"
              value={categoryOfIndustries}
              onChange={setCategoryOfIndustries}
              options={categoryOfIndustriesOptions}
              error={errors.categoryOfIndustries}
              keyValuePair={true}
              multiple={true}
            />
            <DashBoardInput
              label="Park Area"
              value={parkArea}
              onChange={setParkArea}
              placeholder={"Eg: 1000"}
            />
            <DropdownSelect
              label="Park Area Unit"
              value={parkAreaUnit}
              onChange={setParkAreaUnit}
              options={parkAreaUnitOptions}
              error={errors.parkAreaUnit}
              keyValuePair={true}
            />
            <DropdownSelect
              label="Plot Size"
              value={plotSize}
              onChange={setPlotSize}
              options={plotSizeOptions}
              error={errors.plotSize}
              keyValuePair={true}
              multiple={true}
            />
            <DropdownSelect
              label="Park Ownership"
              value={parkOwnership}
              onChange={setParkOwnership}
              options={parkOwnershipOptions}
              error={errors.parkOwnership}
              keyValuePair={true}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">
            Nearby Locations
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DashBoardInput
              label="Nearest Highway"
              value={nearestHighway}
              onChange={setNearestHighway}
              placeholder={"Eg: I-95"}
            />
            <DashBoardInput
              label="Nearest Highway Distance"
              value={nearestHighwayDistance}
              onChange={setNearestHighwayDistance}
              type="number"
              placeholder={"Eg: 5"}
            />
            <DashBoardInput
              label="Nearest Railway"
              value={nearestRailway}
              onChange={setNearestRailway}
              placeholder={"Eg: Grand Central Terminal"}
            />
            <DashBoardInput
              label="Nearest Railway Distance"
              value={nearestRailwayDistance}
              onChange={setNearestRailwayDistance}
              type="number"
              placeholder={"Eg: 10"}
            />
            <DashBoardInput
              label="Nearest Airport"
              value={nearestAirport}
              onChange={setNearestAirport}
              placeholder={"Eg: JFK International Airport"}
            />
            <DashBoardInput
              label="Nearest Airport Distance"
              value={nearestAirportDistance}
              onChange={setNearestAirportDistance}
              type="number"
              placeholder={"Eg: 20"}
            />
            <DashBoardInput
              label="Nearest Sea Port"
              value={nearestSeaPort}
              onChange={setNearestSeaPort}
              placeholder={"Eg: Port of New York and New Jersey"}
            />
            <DashBoardInput
              label="Nearest Sea Port Distance"
              value={nearestSeaPortDistance}
              onChange={setNearestSeaPortDistance}
              type="number"
              placeholder={"Eg: 30"}
            />
            <DashBoardInput
              label="Nearest City"
              value={nearestCity}
              onChange={setNearestCity}
              placeholder={"Eg: New York City"}
            />
            <DashBoardInput
              label="Nearest City Distance"
              value={nearestCityDistance}
              onChange={setNearestCityDistance}
              type="number"
              placeholder={"Eg: 50"}
            />
          </div>
        </div>

        {schemas.schema && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-700">
              Additional Fields
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Object.entries(schemas.schema).map(([field, type]) => (
                <DashBoardInput
                  key={field}
                  label={capitalizeWords(field)}
                  value={schemasFields[field] || ""}
                  onChange={(value) => handleSchemaChange(field, value)}
                  type={type}
                  placeholder={`Eg: ${capitalizeWords(field)}`}
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="isBestSeller"
            checked={isBestSeller}
            onChange={(e) => setIsBestSeller(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label
            htmlFor="isBestSeller"
            className="text-sm font-medium text-gray-700"
          >
            Is Best Seller?
          </label>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add Property
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProperty;
