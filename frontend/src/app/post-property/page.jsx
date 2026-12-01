"use client";
import '../globals.css'
import { ChevronDownIcon } from '@/components/Table/Table';
import { useAmenityContext } from '@/context/AmenityContext';
import { usePropertyFilterOptionContext } from '@/context/FilterOptionContext';
import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@nextui-org/react';
import dynamic from 'next/dynamic';
import React, { useEffect, useState, useRef } from 'react'
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });
import "react-quill/dist/quill.snow.css";
import { z } from 'zod';
import Image from "next/image";
import { useResellPropertyContext } from '@/context/ResellPropertyContext';
import { useUserPropertyContext } from '@/context/UserPropertyContext';
import { FaArrowLeftLong } from 'react-icons/fa6';
import UploadImageVersionTwoComp from '@/components/atoms/UploadImageVersionTwoComp';
import UploadImageComp from '@/components/atoms/UploadImageComp';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';



const DashBoardInput = ({ label, value, onChange, error, required = false, type = "text" ,maxLength,minLength,pattern}) => (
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
      minLength={minLength}
      maxLength={maxLength}
      pattern={pattern}
    />
    {error && <p className="text-sm text-red-500">{error}</p>}
  </div>
);

const page = () => {
  //HOOK'S CONFIG
  const router = useRouter();

  //CONTEXT CONFIG
  const { amenities: availableAmenities, fetchAmenities } = useAmenityContext();
  const { properties, fetchProperties } = useUserPropertyContext();
  const {fetchOptions } = usePropertyFilterOptionContext();
  const {addResellProperty,loading}  = useResellPropertyContext()

    //STATES CONFIG
    const [errors, setErrors] = useState({});
    const [selectedUnits, setSelectedUnits] = useState({
      plotAreaUnit: "sqft",
      widthOfFacingRoadUnit: "feet",
    });

  //TOKEN CONFIG
    const token =  Cookies.get('token')
    
  const plotAreaUnit = selectedUnits.plotAreaUnit;
  const widthOfFacingRoadUnit = selectedUnits.widthOfFacingRoadUnit;

  const areaUnit = selectedUnits.areaUnit;
  const maintenanceDuration = selectedUnits.maintenanceDuration;

  //DROPDOWN OPTION DATA
  const dropdownOptions = {
    plotAreaUnit: [
      { label: "sqft", value: "sqft" },
      { label: "sqm", value: "sqm" },
      { label: "sqyd", value: "sqyd" },
      { label: "aces", value: "acres" },
      { label: "marla", value: "marla" },
      { label: "kanal", value: "kanal" },
      { label: "bigha", value: "bigha" },
    ],
    widthOfFacingRoadUnit: [
      { label: "feet", value: "feet" },
      { label: "meters", value: "meters" },
    ],
  };

    //PROPERTY POSTED BY OPTIONS DATA
    const propertyPostedByOptions = [
      { label: 'Owner', value: 'owner' },
      { label: 'Builder', value: 'builder' },
      { label: 'Agent', value: 'agent' },
    ]
   
    //PROPERTY TYPE OPTIONS DATA
    const propertyTypeOptions = [
      { label: 'Residential', value: 'residential' },
      { label: 'Commercial', value: 'commercial' },
      { label: 'Industrial', value: 'industrial' },
      { label: 'Agricultural', value: 'agricultural' },
    ]
  

  // ADDRESS SECTION STATES
  const [city, setCity] = useState("");
  const [address, setAddress] = useState('');
  const [serviceDropdown, setServiceDropdown] = useState(false);

  // DETAIL SETION STATES
  const [plotArea, setPlotArea] = useState('');
  const [title, setTitle] = useState('');
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");

    //PHOTO SECTION STATES
   const [mainImage, setMainImage] = useState([]);

  //LOCATION SECTION STATES
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  //FEATURES STATES
  const [description, setDescription] = useState('');
  const [propertyFacing, setPropertyFacing] = useState(null);
  const [widthOfFacingRoad, setWidthOfFacingRoad] = useState(null);
  const [amenitiesData, setAmenitiesData] = useState([]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [industrialPark, setIndustrialPark] = useState('');

//PROPERTY FACING DATA
  const propertyFacingData = [
    { label: 'East', value: 'east' },
    { label: 'West', value: 'west' },
    { label: 'North', value: 'north' },
    { label: 'South', value: 'south' },
    { label: 'North-East', value: 'north-east' },
    { label: 'North-West', value: 'north-west' },
    { label: 'South-East', value: 'south-east' },
    { label: 'South-West', value: 'south-west' }, 
  ]

  //PHOTOS SECTION STATES
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');

  //PRICE SECTION STATES
  const [propertyPostedBy, setPropertyPostedBy] = useState(null);
  const [ownership, setOwnership] = useState(null);
  const [loanAvailable, setLoanAvailable] = useState(false)
  const [price, setPrice] = useState('');
  const [propertyType,setPropertyType]= useState(null);

  //OWNERSHIP DATA
  const ownershipData = [
    { label: 'Freehold', value: 'freehold' },
    { label: 'Lease hold', value: 'leasehold' },
    { label: 'Power of Attorney', value: 'power_of_attorney' },
  ]


  //ZOD VALIDATION SCHEMA
  const postResellPropertySchema = z.object({
    city: z.string().min(1, "city is required"),
    title: z.string().min(1, "Title is required"),
    country: z.string().min(1, "country is required"),
    state: z.string().min(1, "state is required"),
    address: z.string().min(1, "address are required"),
    industrialPark: z.string().min(1, "industrial park are required"),
    contactName: z.string().min(1, "name are required"),
    contactEmail: z.string().min(1, "email are required"),
    contactPhone: z.string().min(1, "phone number are required"),
    postalCode: z.string().min(1, "phone number are required"),
    plotArea: z.string().min(1, "Area is required"),
    plotAreaUnit: z.string().min(1, "Area is required"),
    mainImage: z.string().min(1, "main image is required"),
    images: z.array(z.string()).min(1, "At least one image is required"),
    lat: z.string().min(1, "lat is required"),
    lng: z.string().min(1, "lng is required"),

    price: z.string().min(1, "Price are required"),
    widthOfFacingRoad: z.string().min(1, "width of facing road is required"),
  });


  //HANDLE SUBMIT METHOD
  async function handleSubmit(e) {
    e.preventDefault();
    const formData = {
      city,
      country,
      state,
      title,
      address,
      industrialPark: industrialPark['_id'],
      contactName,
      contactEmail,
      contactPhone,
      postalCode,
      plotArea,
      plotAreaUnit,
      images,
      mainImage,
      lat,
      lng,
      description,
      societyAmenities: amenitiesData,
      propertyFacing,
      widthOfFacingRoad,
      price,
      widthOfFacingRoadUnit,
      propertyPostedBy,
      propertyOwnership:ownership,
      loanAvailable,
      propertyType,
    }

  
    try {
      if (!token) {
        postResellPropertySchema.parse(formData);
        const encodedData = encodeURIComponent(JSON.stringify(formData));
        router.push(`/signup?data=${encodedData}`)
      }
      else{
        await addResellProperty(formData,null)
        router.push('/dashboard/resell-property')
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.reduce((acc, curr) => {
          acc[curr.path[0]] = curr.message;
          return acc;
        }, {});
        setErrors(formattedErrors);
      }else{
        console.error('Unexpected error:',error)
      }
    }
  }


  const [activeContainer, setActiveContainer] = useState(null);

  useEffect(() => {
    fetchAmenities();
    fetchOptions();
    fetchProperties();
  }, [])



  useEffect(() => {
    const options = {
      root: null,
      rootMargin: "0px",
      threshold: 0.5,
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveContainer(entry.target.id);
        }
      });
    }, options);
    const containers = document.querySelectorAll(".scroll-container");
    containers.forEach((container) => observer.observe(container));

    //CLEANUP ON UNMOUNT
    return () => {
      containers.forEach((container) => observer.unobserve(container));
    };
  }, []);

  const scrollToContainer = (containerId) => {
    const element = document.getElementById(containerId);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const timeLineData = [
    { name: 'Details', id: 'address_container' },
    { name: 'Contact Info', id: 'detail_container' },
    { name: 'Location', id: 'location_container' },
    { name: 'Photos', id: 'photos_container' },
    { name: 'Features', id: 'features_container' },
    { name: 'Additional detail', id: 'additional_detail_container' },
    { name: 'Price', id: 'price_container' },
  ]

  const handleSelectionChange = (key, selected) => {
    const selectedUnits = Array.from(selected)[0];
    setSelectedUnits((prev) => ({
      ...prev,
      [key]: selectedUnits,
    }));
  };


  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);
    const imageUrls = files.map((file) => URL.createObjectURL(file));
    setInputImages(imageUrls);
    setSelectedImage(imageUrls[0])
  };

  const handleRemoveImage = (image) => {
    setInputImages((prevImages) => {
      const updatedImages = prevImages.filter((img) => img !== image);
      if (updatedImages.length > 0) {

        setSelectedImage(updatedImages[0]);
      } else {
        setSelectedImage(null);
      }
      return updatedImages;
    });
  };

  const handleAmenityChange = (amenityId) => {
    setAmenitiesData((prev) =>
      prev.includes(amenityId) ? prev.filter((id) => id !== amenityId) : [...prev, amenityId]
    );
  };

  const handleFacilityChange = (facility) => {
    setSelectedFacilities((prev) =>
      prev.some((f) => f._id === facility._id)
        ? prev.filter((f) => f._id !== facility._id)
        : [...prev, facility]
    );
  };

  
  const handleServiceDropdownToggle = () => {
    setServiceDropdown(!serviceDropdown);
  };

  const handleIndustrialParkSelect = (value) => {
    setIndustrialPark(value);
    setServiceDropdown(false);
  };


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
        if (!multiple) setIsOpen(false);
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



  return (
    <div className=' flex w-full'>

      {/* TIME LINE SECTION */}
      <div className='bg-[#f3f5fe] hidden smlg:flex items-center px-20 h-full   w-[30%] lg:w-[25%] fixed left-0 top-0'>
        <div className='space-y-2'>
          {
            timeLineData.map((step, index) => (
              <div className='flex-col items-start justify-start'>
                <div className='flex items-start gap-2'>
                  <div>
                    <div key={step.id} className='w-8 h-8 rounded-full text-sm text-white bg-[#022D42] grid place-content-center'>{index + 1}</div>
                    {index !== timeLineData.length - 1 && <p className='rotate-90 mt-3'>----</p>}
                  </div>
                  <p onClick={() => scrollToContainer(step.id)} className={`${step.id === activeContainer ? 'text-lg font-extrabold ' : 'text-sm font-medium '} cursor-pointer mt-1 text-nowrap text-[#022D42]`}>{step.name}</p>
                </div>
              </div>
            ))
          }
        </div>
      </div>
      <div className="bg-white rounded-md ml-0 smlg:ml-[30%] lg:ml-[25%]  p-6 w-full smlg:w-[70%] lg:w-[75%] mx-auto">
        <div className="mb-5 flex items-center justify-start gap-5">
          <FaArrowLeftLong
            className="h-6 w-6 cursor-pointer transition-transform hover:scale-105"
            onClick={()=>router.back()}
          />
          <h1 className="text-3xl font-semibold text-gray-800">Post Property</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ADDRESS SECTION */}
          <div id='address_container' className='scroll-container space-y-4 mt-10'>
            <h2 className=" text-2xl font-bold text-gray-800">Details</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <DashBoardInput
                label={"Property name"}
                value={title}
                onChange={setTitle}
                className="w-full rounded-md border p-3"
                required
                error={errors?.propertyName}
              />
              <div className='relative'>
                <label className="block text-sm font-semibold text-gray-700">
                  Industrial Park<span className='text-red-600'>*</span>
                </label>
                <div
                  onClick={handleServiceDropdownToggle}
                  className="flex cursor-pointer items-center justify-between rounded-md border bg-white p-3 text-gray-700"
                >
                  <input
                    type="text"
                    value={industrialPark?.title}
                    onChange={(e) => setIndustrialPark(e.target.value?.title)}
                    placeholder="Search industrial park..."
                    className="text-gray-700 w-full outline-none"
                  />
                  <div className="relative h-5 w-5">
                    <Image
                      src={"/Arrow-down-simple.svg"}
                      fill
                      alt="arrow down simple"
                    />
                  </div>
                </div>
                {serviceDropdown && (
                  <div className="left-0 top-full absolute z-[9999] max-h-[400px] overflow-y-auto mt-2 flex-col gap-2 w-full rounded-lg bg-white p-4 shadow-[0_0_5px_rgba(0,0,0,0.2)] xl:flex">
                    {properties.length === 0 ? (
                      <div className="text-gray-500">No parks found</div>
                    ) : (
                      properties?.map((property, id) => (
                        <div
                          key={id}
                          onClick={() => handleIndustrialParkSelect(property)}
                          className="cursor-pointer font-bold text-black transition-all duration-300 ease-in-out hover:scale-[101%]"
                        >
                          {property.title}
                        </div>
                      ))
                    )}
                  </div>
                )}
                {errors?.industrialPark && (
                  <p className="text-sm text-red-500">{errors.industrialPark}</p>
                )}
              </div>
            </div>



          </div>


          {/* DETAILS SECTION */}
          <div id='detail_container' className='scroll-container space-y-6 mt-10' >
            <h1 className="text-2xl font-bold text-gray-800">Contact Info</h1>
            <div className='space-y-5'>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <DashBoardInput
                  label="Contact Name"
                  value={contactName}
                  onChange={setContactName}
                  error={errors.contactName}
                  required
                />
                <DashBoardInput
                  label="Contact Phone"
                  value={contactPhone}
                  onChange={setContactPhone}
                  error={errors.contactPhone}
                  required
                  pattern="\d{10}"
                  maxLength={'10'}
                  minLength={'10'}
                
                />
                <DashBoardInput
                  label="Contact Email"
                  value={contactEmail}
                  onChange={setContactEmail}
                  error={errors.contactEmail}
                  required
                />
              </div>

            </div>
          </div>

          {/* LOCATION SECTION */}
          <div id='location_container' className="scroll-container space-y-4 mt-10">
            <h2 className="text-2xl font-semibold text-gray-700">Location</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <DashBoardInput
                label={"Address"}
                value={address}
                onChange={setAddress}
                className="w-full rounded-md border p-3"
                required
              />

              <DashBoardInput
                label="Country"
                value={country}
                onChange={setCountry}
                error={errors.country}
                required
              />
              <DashBoardInput
                label="City"
                value={city}
                onChange={setCity}
                error={errors.city}
                required
              />
              <DashBoardInput
                label="State"
                value={state}
                onChange={setState}
                error={errors.state}
                required
              />
              <DashBoardInput
                label="Postal Code"
                value={postalCode}
                onChange={setPostalCode}
                error={errors.postalCode}
                required
              />
              <DashBoardInput label="Latitude" value={lat} onChange={setLat} error={errors.lat} required />
              <DashBoardInput
                label="Longitude"
                value={lng}
                onChange={setLng}
                error={errors.lng}
                required
              />

            </div>
          </div>


          {/* PHOTOS SECTION */}
          <div id='photos_container' className='scroll-container space-y-6 mt-10' >
            <UploadImageVersionTwoComp error={errors?.images} selectMultiple={true} setImages={setImages} />

            <div className='mt-4'>
              <h1 className='text-[18px] font-bold text-gray-800'>Upload Cover Image</h1>
              <UploadImageComp error={errors?.mainImage} setImages={setMainImage} />
            </div>
          </div>


          {/* FEATURES SECTION */}
          <div id='features_container' className='scroll-container space-y-6 mt-10'>
            <h2 className="text-2xl font-bold">Features</h2>

            <div className="space-y-2 rounded-md bg-white">
              <label className="block text-sm font-semibold text-gray-700">
                Description
              </label>
              <ReactQuill
                value={description}
                onChange={setDescription}
                className="w-full border"
                theme="snow"
                required
                style={{
                  height: "250px", // Fixed height for the editor
                  overflow: "auto",
                }}
              />
              {errors?.description && (
                <p className="text-sm text-red-500">{errors.description}</p>
              )}
            </div>
            {/* 
            <DashBoardInput
              label={"Society Amenities"}
              value={societyAmenities}
              onChange={setSocietyAmenities}
              className="w-full rounded-md border p-3"
              required
            /> */}


            <div className="space-y-4">
              <h2 className="text-[18px] font-semibold text-gray-700">Amenities</h2>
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
                          onChange={() => handleAmenityChange(amenity._id)}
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
                            onClick={() => handleAmenityChange(amenityId)}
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

            {/* <div className="space-y-4">
              <h2 className="text-[18px] font-semibold text-gray-700">Facilities</h2>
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
                          onChange={() => handleFacilityChange(facility)}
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
                          onClick={() => handleFacilityChange(facility)}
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
            </div> */}
          </div>

          {/* ADDITIONAL DETAIL SECTION */}
          <div id='additional_detail_container' className='scroll-container space-y-6 mt-10'>
            <h2 className="text-2xl font-semibold text-gray-700">Additional Details</h2>
            <div className='flex items-end  gap-4 mt-2'>
              <DashBoardInput
                label={"Area"}
                value={plotArea}
                onChange={setPlotArea}
                className="w-full rounded-md border p-3"
                required
              />
              <Dropdown>
                <DropdownTrigger className="hidden sm:flex">
                  <Button
                    endContent={<ChevronDownIcon className="text-small" />}
                    variant="flat"
                  >
                    {selectedUnits.plotAreaUnit} {/* Display the currently selected unit */}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu
                  disallowEmptySelection
                  aria-label="Table Columns"
                  closeOnSelect={false}
                  selectedKeys={[selectedUnits.plotAreaUnit]} // Pass the selected state
                  selectionMode="single"
                  onSelectionChange={(e) => handleSelectionChange("plotAreaUnit", e)}
                >
                  {dropdownOptions.plotAreaUnit.map((unit) => (
                    <DropdownItem
                      key={unit.value}
                      className="capitalize"
                      textValue={unit.value} // Add text value for accessibility
                    >
                      {unit.value}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            </div>
            <div>
              <h2 className=" text-sm font-bold">Property Facing</h2>
              <div className='flex gap-3 flex-wrap  mt-2'>
                {
                  propertyFacingData.map((facing, index) => <div key={facing.label} onClick={() => setPropertyFacing(facing.value)} className={`${propertyFacing === facing.value ? 'bg-[#022D42] text-white' : 'bg-none text-gray-800'} px-3  h-9 border border-gray-500 rounded-full grid place-content-center text-sm cursor-pointer`}>
                    {facing.label}
                  </div>)
                }
              </div>
              {errors?.propertyFacing && <p className='text-sm text-red-600'>{errors.propertyFacing}</p>}
            </div>

            <div>
              <div className='flex items-end  gap-4 mt-2'>
                <DashBoardInput
                  label={"Width of facing road"}
                  value={widthOfFacingRoad}
                  onChange={setWidthOfFacingRoad}
                  className="w-full rounded-md border p-3"
                  error={errors?.widthOfFacingRoad}
                  required
                />
                <Dropdown>
                  <DropdownTrigger className="hidden sm:flex">
                    <Button
                      endContent={<ChevronDownIcon className="text-small" />}
                      variant="flat"
                    >
                      {selectedUnits.widthOfFacingRoadUnit} {/* Display the currently selected unit */}
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    disallowEmptySelection
                    aria-label="Table Columns"
                    closeOnSelect={false}
                    selectedKeys={[selectedUnits.widthOfFacingRoadUnit]} // Pass the selected state
                    selectionMode="single"
                    onSelectionChange={(e) => handleSelectionChange("widthOfFacingRoadUnit", e)}
                  >
                    {dropdownOptions.widthOfFacingRoadUnit.map((unit) => (
                      <DropdownItem
                        key={unit.value}
                        className="capitalize"
                        textValue={unit.value} // Add text value for accessibility
                      >
                        {unit.value}
                      </DropdownItem>
                    ))}
                  </DropdownMenu>
                </Dropdown>
              </div>
            </div>
          </div>


          {/* PRICE SECTION */}
          <div id='price_container' className='scroll-container mt-10 space-y-6'>

            <h2 className="text-2xl font-bold">Price</h2>
            <div>
              <h2 className="mt-2 text-sm font-bold">Are you Owner , Builder or Agent?</h2>
              <div className='flex gap-3 mt-2'>
                {
                  propertyPostedByOptions.map((item, index) => <div key={index} onClick={() => setPropertyPostedBy(item.value)} className={`${propertyPostedBy === item.value ? 'bg-[#022D42] text-white' : 'bg-none text-gray-800'} px-3  h-9 border border-gray-500 rounded-full grid place-content-center text-sm cursor-pointer`}>
                    {item.label}
                  </div>)
                }
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold">Ownership</h2>
              <div className='flex gap-3 mt-2'>
                {
                  ownershipData.map((item, index) => <div key={index} onClick={() => setOwnership(item.value)} className={`${ownership === item.value ? 'bg-[#022D42] text-white' : 'bg-none text-gray-800'} px-3  h-9 border border-gray-500 rounded-full grid place-content-center text-sm cursor-pointer`}>
                    {item.label}
                  </div>)
                }
              </div>
            </div>


            <div>
              <h2 className="text-sm font-bold">Property Type</h2>
              <div className='flex gap-3 mt-2'>
                {
                  propertyTypeOptions.map((item, index) => <div key={index} onClick={() => setPropertyType(item.value)} className={`${propertyType === item.value ? 'bg-[#022D42] text-white' : 'bg-none text-gray-800'} px-3  h-9 border border-gray-500 rounded-full grid place-content-center text-sm cursor-pointer`}>
                    {item.label}
                  </div>)
                }
              </div>
            </div>

            <DashBoardInput
              label={"Price"}
              value={price}
              onChange={setPrice}
              className="w-full rounded-md border p-3"
              required
            />

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isBestSeller"
                checked={loanAvailable}
                onChange={(e) => setLoanAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="isBestSeller" className="text-sm font-medium text-gray-700">
                Loan Available?
              </label>
            </div>

          </div>

          {/* BUTTONS SECTION */}
          <div className='flex items-center gap-4 mt-10'>
            <Button onClick={()=>router.back()} type='button'>Cancel</Button>
            <Button type='submit' className="bg-[#022D42] text-white max-w-fit">{loading ? <div className='w-5 h-5 border border-white border-b-0 rounded-full animate-spin'></div>: 'Submit'}</Button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default page
