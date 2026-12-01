"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePropertyContext } from "@/context/PropertyContext";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { useSchemaContext } from "@/context/SchemaContext";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useAmenityContext } from "@/context/AmenityContext";
import { useNavbarTabContext } from "@/context/NavbarTabContext";
import { usePropertyFilterOptionContext } from "@/context/FilterOptionContext";
import Image from "next/image";
import { capitalizeWords } from "@/utils/stringFunctions";
import { IndustrialParkType, plotSizeOptions, greenRatingOptions, categoryOfIndustriesOptions, parkAreaUnitOptions, parkOwnershipOptions } from "@/testdata/site-data";
import UploadImageComp from "@/components/atoms/UploadImageComp";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const DashBoardInput = ({ label, value, onChange, error, required = false, type = "text", placeholder }) => (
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
    />
    {error && <p className="text-sm text-red-500">{error}</p>}
  </div>
);

const DropdownSelect = ({ label, value, onChange, options, error, multiple = false, keyValuePair = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredOptions = options.filter(option => {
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
      onChange(prevValue => {
        const newValue = Array.isArray(prevValue) ? prevValue : [];
        const compareValue = keyValuePair ? option.key : option;
        return newValue.includes(compareValue)
          ? newValue.filter(item => item !== compareValue)
          : [...newValue, compareValue];
      });
    } else {
      onChange(keyValuePair ? option.key : option);
      setIsOpen(false);
    }
    setSearchTerm('');
  };

  const getDisplayValue = () => {
    if (!value) return '';
    if (multiple) {
      if (keyValuePair) {
        return Array.isArray(value)
          ? value.map(key => options.find(opt => opt.key === key)?.value).filter(Boolean).join(', ')
          : '';
      }
      return Array.isArray(value) ? value.join(', ') : '';
    }
    if (keyValuePair) {
      const selectedOption = options.find(opt => opt.key === value);
      return selectedOption ? selectedOption.value : '';
    }
    return value;
  };

  return (
    <div className="space-y-1 relative" ref={dropdownRef}>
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
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <Image src="/Arrow-down-simple.svg" width={20} height={20} alt="arrow down" />
        </div>
      </div>
      {isOpen && filteredOptions.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-300 bg-white shadow-lg">
          {filteredOptions.map((option, index) => (
            <li
              key={index}
              onClick={() => handleOptionClick(option)}
              className={`cursor-pointer p-2 hover:bg-gray-100 ${multiple && Array.isArray(value) &&
                (keyValuePair
                  ? value.includes(option.key)
                  : value.includes(option)
                ) ? 'bg-blue-100' : ''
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
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggle = (option) => {
    onChange(prevValue => {
      const newValue = Array.isArray(prevValue) ? prevValue : [];
      return newValue.includes(option)
        ? newValue.filter(item => item !== option)
        : [...newValue, option];
    });
  };

  return (
    <div className="space-y-1 relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClick={() => setIsOpen(!isOpen)}
          placeholder={value.length > 0 ? `${value.length} selected` : `Select ${label.toLowerCase()}...`}
          className="w-full rounded-md border border-gray-300 p-2 pr-10 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <Image src="/Arrow-down-simple.svg" width={20} height={20} alt="arrow down" />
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
                className="flex items-center cursor-pointer p-2 hover:bg-gray-100"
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


const UpdateProperty = ({ initialData, onClose }) => {
  const { updateProperty } = usePropertyContext();
  const { schemas, fetchPropertySchema } = useSchemaContext();
  const { amenities: availableAmenities, fetchAmenities } = useAmenityContext();
  const { tabs, fetchTabs } = useNavbarTabContext();
  const { filterOptions, fetchOptions } = usePropertyFilterOptionContext();

  // Form state
  const [title, setTitle] = useState(initialData.title || "");
  const [slug, setSlug] = useState(initialData.slug || "");
  const [description, setDescription] = useState(initialData.description || "");
  const [price, setPrice] = useState(initialData.price || "");
  const [address, setAddress] = useState(initialData.address || "");
  const [city, setCity] = useState(initialData.city || "");
  const [state, setState] = useState(initialData.state || "");
  const [country, setCountry] = useState(initialData.country || "");
  const [postalCode, setPostalCode] = useState(initialData.postalCode || "");
  const [lat, setLat] = useState(initialData.lat || "");
  const [lng, setLng] = useState(initialData.lng || "");
  const [contactName, setContactName] = useState(initialData.contactName || "");
  const [contactPhone, setContactPhone] = useState(initialData.contactPhone || "");
  const [contactEmail, setContactEmail] = useState(initialData.contactEmail || "");
  const [amenitiesData, setAmenitiesData] = useState(initialData.amenities?.map(a => a._id) || []);
  const [logo, setLogo] = useState(initialData.logo || "");
  const [brochure, setBrochure] = useState(initialData.brochure || []);
  const [incentives, setIncentives] = useState(initialData.incentives || []);
  const [greenRating, setGreenRating] = useState(initialData.greenRating || []);
  const [categoryOfIndustries, setCategoryOfIndustries] = useState(initialData.categoryOfIndustries || []);
  const [parkArea, setParkArea] = useState(initialData.parkArea || "");
  const [parkOwnership, setParkOwnership] = useState(initialData.parkOwnership || null);
  const [parkAreaUnit, setParkAreaUnit] = useState(initialData.parkAreaUnit || null);
  const [plotSize, setPlotSize] = useState(initialData.plotSize || []);
  const [nearestHighway, setNearestHighway] = useState(initialData.nearestHighway || "");
  const [nearestRailway, setNearestRailway] = useState(initialData.nearestRailway || "");
  const [nearestAirport, setNearestAirport] = useState(initialData.nearestAirport || "");
  const [nearestSeaPort, setNearestSeaPort] = useState(initialData.nearestSeaPort || "");
  const [nearestHighwayDistance, setNearestHighwayDistance] = useState(initialData.nearestHighwayDistance || "");
  const [nearestRailwayDistance, setNearestRailwayDistance] = useState(initialData.nearestRailwayDistance || "");
  const [nearestAirportDistance, setNearestAirportDistance] = useState(initialData.nearestAirportDistance || "");
  const [nearestSeaPortDistance, setNearestSeaPortDistance] = useState(initialData.nearestSeaPortDistance || "");
  const [nearestCity, setNearestCity] = useState(initialData.nearestCity || "");
  const [nearestCityDistance, setNearestCityDistance] = useState(initialData.nearestCityDistance || "");
  const [mainImage, setMainImage] = useState(initialData.mainImage || "");
  const [images, setImages] = useState(initialData.images || []);
  const [isBestSeller, setIsBestSeller] = useState(initialData.isBestSeller || false);
  const [schemasFields, setSchemasFields] = useState(initialData.details || {});
  const [category, setCategory] = useState(initialData.category || "");
  const [subCategory, setSubCategory] = useState(initialData.subCategory || "");
  const [subCategories, setSubCategories] = useState([]);
  const [parkType, setParkType] = useState(initialData.parkType || []);
  const [selectedFacilities, setSelectedFacilities] = useState(initialData.details?.selectedDetails || []);

  // Form errors state
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchAmenities();
    fetchPropertySchema();
    fetchTabs();
    fetchOptions();
  }, []);

  useEffect(() => {
    if (category) {
      const findTab = tabs.find((tab) => tab.name === category);
      setSubCategories(findTab?.categories || []);
    } else {
      setSubCategories([]);
    }
  }, [category, tabs]);

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setSubCategory(""); // Reset subcategory when category changes
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!lat || !lng || !mainImage || images.length === 0) {
      alert(
        "Please fill in all required fields: Latitude, Longitude, Main Image, and at least one image.",
      );
      return;
    }

    let DetailObject = {};

    selectedFacilities?.forEach((element) => {
      if (DetailObject[element?.filter]) {
        DetailObject[element?.filter].push(element?.filterValue);
      } else {
        DetailObject[element?.filter] = [element?.filterValue];
      }
    });

    const updatedProperty = {
      id: initialData?._id,
      title,
      slug,
      description,
      price,
      address,
      lat,
      lng,
      city,
      state,
      country,
      postalCode,
      contactName,
      contactPhone,
      amenities: amenitiesData,
      contactEmail,
      isBestSeller,
      details: {
        otherDetails: DetailObject,
        selectedDetails: selectedFacilities,
        ...schemasFields,
      },
      mainImage,
      images,
      category,
      subCategory,
      parkType,
      plotSize,
      logo,
      brochure,
      incentives,
      greenRating,
      categoryOfIndustries,
      parkArea,
      parkOwnership,
      parkAreaUnit,
      nearestHighway,
      nearestHighwayDistance,
      nearestAirport,
      nearestAirportDistance,
      nearestRailway,
      nearestRailwayDistance,
      nearestSeaPort,
      nearestSeaPortDistance,
      nearestCity,
      nearestCityDistance,
    };

    try {
      await updateProperty(updatedProperty);
      onClose();
    } catch (error) {
      console.error("Error updating property:", error);
    }
  };

  const handleSchemaChange = (field, value) => {
    setSchemasFields((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-5 flex items-center justify-start gap-5">
        <FaArrowLeftLong
          className="h-6 w-6 cursor-pointer transition-transform hover:scale-105"
          onClick={onClose}
        />
        <h1 className="text-3xl font-semibold text-gray-800">Update Property</h1>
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
              placeholder={"Eg: Industrial Park"}
              required
            />
            <DashBoardInput label="Slug" value={slug} onChange={setSlug} error={errors.slug} required placeholder={"industrial-park"} />
            <DashBoardInput label="Price" value={price} onChange={setPrice} error={errors.price} placeholder={"100"} />
            {/* <DashBoardInput label="Logo URL" value={logo} onChange={setLogo} /> */}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Images</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Upload Logo</h1>
              <UploadImageComp setImages={setLogo} currentData={logo} />
            </div>
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Main Image</h1>
              <UploadImageComp setImages={setMainImage} currentData={mainImage} />
            </div>
            {/* <DashBoardInput
              label="Main Image URL"
              value={mainImage}
              onChange={setMainImage}
              error={errors.mainImage}
              required
            /> */}

            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Additional Images</h1>
              <UploadImageComp setImages={setImages} currentData={images} selectMultiple={true} />
            </div>
            {/* <DashBoardInput
              label="Additional Images (comma-separated URLs)"
              value={images.join(", ")}
              onChange={(value) => setImages(value.split(",").map((img) => img.trim()))}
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
              placeholder={"1234 Industrial Park Dr"}
              required
            />
            <DashBoardInput label="City" value={city} onChange={setCity} error={errors.city} placeholder={"New York"} required />
            <DashBoardInput label="State" value={state} onChange={setState} error={errors.state} placeholder={"LA"} required />
            <DashBoardInput
              label="Country"
              value={country}
              onChange={setCountry}
              error={errors.country}
              placeholder={"United States"}
              required
            />
            <DashBoardInput
              label="Postal Code"
              value={postalCode}
              onChange={setPostalCode}
              error={errors.postalCode}
              placeholder={"12345"}
              required
            />
            <DashBoardInput label="Latitude" value={lat} onChange={setLat} error={errors.lat} placeholder={"24.67"} required />
            <DashBoardInput
              label="Longitude"
              value={lng}
              onChange={setLng}
              error={errors.lng}
              placeholder={"45.78"}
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
          <h2 className="text-2xl font-semibold text-gray-700 lg:mt-[4rem] sm:mt-[6rem]">Contact Details</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <DashBoardInput
              label="Contact Name"
              value={contactName}
              onChange={setContactName}
              error={errors.contactName}
              placeholder={"John Doe"}
              required
            />
            <DashBoardInput
              label="Contact Phone"
              value={contactPhone}
              onChange={setContactPhone}
              error={errors.contactPhone}
              placeholder={"1234567890"}
              required
            />
            <DashBoardInput
              label="Contact Email"
              value={contactEmail}
              onChange={setContactEmail}
              error={errors.contactEmail}
              placeholder={"john@gmail.com"}
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Category & Subcategory</h2>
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
              <label className="block text-sm font-medium text-gray-700">Available Amenities</label>
              <div className="mt-1 max-h-60 overflow-y-auto rounded-md border border-gray-300 p-2">
                {availableAmenities.map((amenity) => (
                  <div key={amenity._id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={amenity._id}
                      checked={amenitiesData.includes(amenity._id)}
                      onChange={() => {
                        setAmenitiesData(prev =>
                          prev.includes(amenity._id)
                            ? prev.filter(id => id !== amenity._id)
                            : [...prev, amenity._id]
                        );
                      }}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor={amenity._id} className="ml-2 block text-sm text-gray-900">
                      {amenity.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Selected Amenities</label>
              <div className="mt-1 flex flex-wrap gap-2">
                {amenitiesData.map((amenityId) => {
                  const amenity = availableAmenities.find((a) => a._id === amenityId);
                  return (
                    <span
                      key={amenityId}
                      className="inline-flex items-center rounded-full bg-blue-100 px-3 py-0.5 text-sm font-medium text-blue-800"
                    >
                      {amenity?.name}
                      <button
                        type="button"
                        onClick={() => setAmenitiesData(prev => prev.filter(id => id !== amenityId))}
                        className="ml-1 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:bg-blue-500 focus:text-white focus:outline-none"
                      >
                        <span className="sr-only">Remove amenity</span>
                        <svg className="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                          <path strokeLinecap="round" strokeWidth="1.5" d="M1 1l6 6m0-6L1 7" />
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
              <label className="block text-sm font-medium text-gray-700">Available Facilities</label>
              <div className="mt-1 max-h-60 overflow-y-auto rounded-md border border-gray-300 p-2">
                {filterOptions.map((facility) => (
                  <div key={facility._id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={facility._id}
                      checked={selectedFacilities.some((f) => f._id === facility._id)}
                      onChange={() => {
                        setSelectedFacilities(prev =>
                          prev.some(f => f._id === facility._id)
                            ? prev.filter(f => f._id !== facility._id)
                            : [...prev, facility]
                        );
                      }}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor={facility._id} className="ml-2 block text-sm text-gray-900">
                      {facility.filterValue}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Selected Facilities</label>
              <div className="mt-1 flex flex-wrap gap-2">
                {selectedFacilities.map((facility) => (
                  <span
                    key={facility._id}
                    className="inline-flex items-center rounded-full bg-green-100 px-3 py-0.5 text-sm font-medium text-green-800"
                  >
                    {facility.filterValue}
                    <button
                      type="button"
                      onClick={() => setSelectedFacilities(prev => prev.filter(f => f._id !== facility._id))}
                      className="ml-1 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-green-400 hover:bg-green-200 hover:text-green-500 focus:bg-green-500 focus:text-white focus:outline-none"
                    >
                      <span className="sr-only">Remove facility</span>
                      <svg className="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                        <path strokeLinecap="round" strokeWidth="1.5" d="M1 1l6 6m0-6L1 7" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700">Additional Details</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Brochures</h1>
              <UploadImageComp setImages={setBrochure} currentData={brochure} selectMultiple={true} acceptType="pdf" />
            </div>
            {/* <DashBoardInput
              label="Brochure URL"
              value={brochure.join(", ")}
              onChange={(value) => setBrochure(value.split(",").map((url) => url.trim()))}
            /> */}
            <div>
              <h1 className="block text-[18px] font-semibold text-gray-700 mb-3">Incentives</h1>
              <UploadImageComp setImages={setIncentives} currentData={incentives} selectMultiple={true} acceptType="pdf" />
            </div>
            {/* <DashBoardInput
              label="Incentives"
              value={incentives.join(", ")}
              onChange={(value) => setIncentives(value.split(",").map((item) => item.trim()))}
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
            <DashBoardInput label="Park Area" value={parkArea} onChange={setParkArea} />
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
          <h2 className="text-2xl font-semibold text-gray-700">Nearby Locations</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DashBoardInput label="Nearest Highway" value={nearestHighway} placeholder={"NH-32"} onChange={setNearestHighway} />
            <DashBoardInput
              label="Nearest Highway Distance"
              value={nearestHighwayDistance}
              onChange={setNearestHighwayDistance}
              placeholder={"5"}
              type="number"
            />
            <DashBoardInput label="Nearest Railway" value={nearestRailway} placeholder={"Mumbai Central"} onChange={setNearestRailway} />
            <DashBoardInput
              label="Nearest Railway Distance"
              value={nearestRailwayDistance}
              onChange={setNearestRailwayDistance}
              placeholder={"10"}
              type="number"
            />
            <DashBoardInput label="Nearest Airport" value={nearestAirport} placeholder={"IGI Airport"} onChange={setNearestAirport} />
            <DashBoardInput
              label="Nearest Airport Distance"
              value={nearestAirportDistance}
              onChange={setNearestAirportDistance}
              placeholder={"15"}
              type="number"
            />
            <DashBoardInput label="Nearest Sea Port" value={nearestSeaPort} placeholder={"mumbai sea port"} onChange={setNearestSeaPort} />
            <DashBoardInput
              label="Nearest Sea Port Distance"
              value={nearestSeaPortDistance}
              onChange={setNearestSeaPortDistance}
              placeholder={"20"}
              type="number"
            />
            <DashBoardInput label="Nearest City" value={nearestCity} placeholder={"Delhi"} onChange={setNearestCity} />
            <DashBoardInput
              label="Nearest City Distance"
              value={nearestCityDistance}
              onChange={setNearestCityDistance}
              placeholder={"50"}
              type="number"
            />
          </div>
        </div>


        {schemas.schema && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-700">Additional Fields</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Object.entries(schemas.schema).map(([field, type]) => (
                <DashBoardInput
                  key={field}
                  label={capitalizeWords(field)}
                  value={schemasFields[field] || ""}
                  onChange={(value) => handleSchemaChange(field, value)}
                  placeholder={capitalizeWords(field)}
                  type={type}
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
          <label htmlFor="isBestSeller" className="text-sm font-medium text-gray-700">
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
            Update Property
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateProperty;

