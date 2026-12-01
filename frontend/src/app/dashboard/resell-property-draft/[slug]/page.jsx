"use client";
import BrownLine from "@/components/atoms/BrownLine";

import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiPhoneCall } from "react-icons/fi";
import { IoMdAdd } from "react-icons/io";
import {
    GoogleMap,
    Marker,
    useLoadScript,
} from "@react-google-maps/api";
import { GoArrowLeft, GoArrowRight } from "react-icons/go";
import { RxCross2 } from "react-icons/rx";

import { usePathname, useRouter } from "next/navigation";

import Loader from "@/components/atoms/Loader";
import { capitalizeWords } from "@/utils/stringFunctions";
import { FilterNumericEnums } from "@/utils/navigation";
import { usePropertyContext } from "@/context/PropertyContext";
import Cookies from "js-cookie";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useResellPropertyContext } from "@/context/ResellPropertyContext";
import { ViewToggle } from "@/components/TogglePropertyView/Toggle";

const fieldsToShow = [
    "price",
    "nearestHighway",
    "nearestHighwayDistance",
    "nearestAirport",
    "nearestAirportDistance",
    "nearestRailway",
    "nearestRailwayDistance",
    "nearestSeaPort",
    "nearestSeaPortDistance",
    "parkArea",
    "parkAreaUnit",
    "nearestCity",
    "nearestCityDistance",
    "greenRating",
    "parkOwnership",
];

const fieldsToAddKm = [
    "nearestHighwayDistance",
    "nearestAirportDistance",
    "nearestRailwayDistance",
    "nearestSeaPortDistance",
    "nearestCityDistance",
]



const containerStyle = {
    width: "100%",
    height: "400px", // Default for smaller screens
};

const PropertyLocation = ({ lat, lng }) => {
    const center = useMemo(() => ({ lat, lng }), []);
    return (
        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={10}>
            <Marker position={center} />
        </GoogleMap>
    );
};

const DraftProperty = () => {
    const [individualProperty, setIndividualProperty] =
        useState({
            _id: "",
            title: "",
            slug: "",
            description: "",
            price: 0,
            address: "",
            lat: 0,
            lng: 0,
            city: "",
            state: "",
            country: "",
            postalCode: "",
            contactName: "",
            contactPhone: "",
            contactEmail: "",
            mainImage: "",
            isReadyToPublish: false,
            isBestSeller: false,
            postedData: "",
            images: [],
            amenities: [],
            details: {},
            logo: "",
            brochure: [],
            incentives: [],
            greenRating: [],
            nearestHighway: "",
            nearestAirport: "",
            nearestRailway: "",
            nearestSeaPort: "",
            nearestCity: "",
            nearestHighwayDistance: 0,
            nearestAirportDistance: 0,
            nearestRailwayDistance: 0,
            nearestSeaPortDistance: 0,
            nearestCityDistance: 0,
            parkArea: 0,
            parkAreaUnit: "",
            parkOwnership: "",
            plotSize: [],
            categoryOfIndustries: [],
        });

    const [resellPropertiesDetail, setResellPropertiesDetail] = useState({
        _id: "",
        title: "",
        slug: "",
        description: "",
        price: 0,
        address: "",
        lat: 0,
        lng: 0,
        city: "",
        state: "",
        country: "",
        postalCode: "",
        contactName: "",
        contactPhone: "",
        contactEmail: "",
        mainImage: "",
        isReadyToPublish: false,
        isBestSeller: false,
        postedData: "",
        images: [],
        amenities: [],
        details: {},
        logo: "",
        brochure: [],
        incentives: [],
        greenRating: [],
        nearestHighway: "",
        nearestAirport: "",
        nearestRailway: "",
        nearestSeaPort: "",
        nearestCity: "",
        nearestHighwayDistance: 0,
        nearestAirportDistance: 0,
        nearestRailwayDistance: 0,
        nearestSeaPortDistance: 0,
        nearestCityDistance: 0,
        parkArea: 0,
        parkAreaUnit: "",
        parkOwnership: "",
        plotSize: [],
        categoryOfIndustries: [],
    });

    const { getResellPropertyBySlug, updateResellPropertyStatus } = useResellPropertyContext();
    const [readMoreActive, setReadMoreActive] = useState(false);
    const scrollRef = useRef(null);
    const [imageCarousel, setImageCarousel] = useState(false);
    const [loader, setLoader] = useState(true);
    const [setCredLoader, setLoaderCred] = useState(true);
    const [mapLoaded, setMapLoaded] = useState(true);

    const [queryName, setQueryName] = useState("");
    const [queryEmail, setQueryEmail] = useState("");
    const [queryNumber, setQueryNumber] = useState("");
    const [isPropertyOwner, setIsPropertyOwner] = useState(false);
    const [viewType, setViewType] = useState("list");
    const pathname = usePathname();
    const slug = pathname.split("/").pop();

    const Router = useRouter();
    const userId = Cookies.get("id");
    const userRole = Cookies.get("role");

    const handlePublish = async (value) => {
        const data = await updateResellPropertyStatus(individualProperty, value);
        Router.back();
    };

    useEffect(() => {
        (async () => {
            if (slug) {
                const data = await getResellPropertyBySlug(slug);
                console.log('data>>>>>>>>>>', data.resellProperty)
                setIndividualProperty(data.resellProperty);
                setResellPropertiesDetail(data.resellProperty)


                if (userId === data?.resellProperty?.agent_id?._id || userRole === "admin") {
                    setIsPropertyOwner(true);
                }
                setLoader(false);
            }
        })();
    }, [slug]);

    const [currentIndex, setCurrentIndex] = useState(0);
    const handlePrev = () => {
        setCurrentIndex((prev) =>
            prev === 0
                ? (individualProperty?.images?.length || 1) - 1 // Use a default length of 1
                : prev - 1,
        );
    };

    const handleNext = () => {
        setCurrentIndex((prev) =>
            prev === (individualProperty?.images?.length || 1) - 1 // Use a default length of 1
                ? 0
                : prev + 1,
        );
    };

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY;

    if (!apiKey) {
        return <div>Google Maps API Key is missing</div>;
    }

    const { isLoaded } = useLoadScript({
        googleMapsApiKey: apiKey,
    });

    if (!isLoaded) {
        console.log("The map is not loaded using the useLoadScript");
        return <Loader />;
    }
    // else {
    //     setMapLoaded(true)
    //     console.log("The map is loaded using the useLoadScript")
    // }

    console.log("final the map laoded is  ", mapLoaded);

    const renderValue = (val) => {
        if (typeof val === "string" || typeof val === "number") {
            return val;
        } else if (Array.isArray(val)) {
            return val.join(", ");
        } else if (val && typeof val === "object") {
            return Object.entries(val)
                .map(([key, value]) => `${capitalizeWords(key)}: ${value}`)
                .join(", ");
        }
        return null; // Handle unexpected types gracefully
    };

    const renderDetails = (key, value, index) => {
        if (key === 'numericDetails') {
            return Object.entries(value).map(([key1, val], index1) => (
                <tr
                    key={index1}
                    className={`p-2 flex justify-between font-banana ${index1 % 2 !== 0 ? 'bg-[#F4F4F4]' : 'bg-white'
                        }`}
                >
                    <td className="text-light-gray font-medium text-xs leading-[13.44px]">
                        {capitalizeWords(FilterNumericEnums[key1])}
                    </td>
                    <td className="text-cta-darker lg:min-w-[450px] w-[150px]  text-sm leading-[15.68px] font-medium">
                        {renderValue(val)} km
                    </td>
                </tr>
            ));
        } else if (key === 'otherDetails') {
            return Object.entries(value).map(([key2, val], index2) => (
                <tr
                    key={index2}
                    className={`p-2 flex justify-between  font-banana ${index2 % 2 !== 0 ? 'bg-[#F4F4F4]' : 'bg-white'
                        }`}
                >
                    <td className="text-light-gray font-medium text-xs leading-[13.44px]">
                        {capitalizeWords(key2)}
                    </td>
                    <td className="text-cta-darker lg:w-[450px] w-[150px] text-sm leading-[15.68px] font-medium">
                        {renderValue(val)}
                    </td>
                </tr>
            ));
        }
        else if (key === "selectedDetails") {
            return;
        }
        else {
            return (
                <tr
                    key={index}
                    className={`p-2 flex justify-between font-banana ${index % 2 !== 0 ? 'bg-[#F4F4F4]' : 'bg-white'
                        }`}
                >
                    <td className="text-light-gray font-medium text-xs leading-[13.44px]">
                        {capitalizeWords(key)}
                    </td>
                    <td className="text-cta-darker lg:min-w-[450px] w-[150px]  text-sm leading-[15.68px] font-medium">
                        {value}
                    </td>
                </tr>
            );
        }
    };



    const renderNewValues = (key, value) => {
        if (Array.isArray(value)) {
            // Join array values with a comma
            return value.join(", ");
        } else if (typeof value === "object" && value !== null) {
            // Handle nested objects gracefully
            return JSON.stringify(value);
        } else if (value === null || value === undefined) {
            // Fallback for null/undefined
            return "N/A";
        } else {
            // For strings, numbers, or other primitives
            // for fieldsToAddKm

            if (fieldsToAddKm.includes(key)) {
                return `${value} km`;
            }

            if (key === "price") {
                return `₹ ${value}`;
            }

            return value.toString();
        }
    };

    const BasicDetailComp = ({ name = '', value = '' }) => {
        return (<div className="space-y-2 ">
            <p className="text-gray-600 font-medium text-sm">{name}</p>
            <p className="text-gray-800 font-bold text-2xl">
                {value}
            </p>
        </div>)
    }

    console.log('resellPropertydata>>>>', resellPropertiesDetail)
    return <div> {loader && !mapLoaded ? (
        <Loader />
    ) : !isPropertyOwner ? (
        <div className="flex h-full w-full items-center justify-center">
            You aren't allow to visit this page
        </div>
    ) : (
        isPropertyOwner && !loader && mapLoaded && <>
            {imageCarousel && (
                <div className="fixed  z-[999999] flex min-h-full bottom-0 w-full md:w-[90%] flex-col items-center justify-between gap-20 overflow-hidden bg-black bg-opacity-50 p-4 backdrop-blur-lg">
                    <div className="flex  w-full flex-row justify-start">
                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-basic bg-white"
                            onClick={() => setImageCarousel(false)}
                        >
                            <RxCross2 className="h-6 w-6 text-cta-darker" />
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        {individualProperty?.images &&
                            individualProperty?.images.map((image, index) => {
                                // Determine positioning
                                const isCurrent = index === currentIndex;
                                const isPrev =
                                    index ===
                                    (currentIndex - 1 + individualProperty?.images?.length) %
                                    individualProperty?.images?.length;
                                const isNext =
                                    index ===
                                    (currentIndex + 1) % individualProperty?.images?.length;

                                return (
                                    <img
                                        key={index}
                                        src={image}
                                        alt={`Slide ${index}`}
                                        className={`absolute h-[200px] max-w-[350px] rounded-lg transition-all duration-500 ease-in-out lg:h-[418px] lg:max-w-max ${isCurrent ? "z-10 translate-x-0 scale-110 opacity-100" : ""} ${isPrev ? "z-5 scale-75 opacity-70 lg:-translate-x-[120%]" : ""} ${isNext ? "z-5 translate-x-[120%] scale-75 opacity-70" : ""} ${!isCurrent && !isPrev && !isNext ? "pointer-events-none opacity-0" : ""} `}
                                    />
                                );
                            })}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-basic bg-white transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]"
                            onClick={handlePrev}
                        >
                            <GoArrowLeft className="h-6 w-6 text-cta-darker" />
                        </button>
                        <button
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-basic bg-white transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]"
                            onClick={handleNext}
                        >
                            <GoArrowRight className="h-6 w-6 text-cta-darker" />
                        </button>
                    </div>
                </div>
            )}
            <div
                className={`relative transform transition-transform duration-500 ease-in-out`}
            >

                <div className="h-full w-full bg-gray-100">

                    {/* TITTLE SECTION */}
                    <div className="mb-5 space-y-1 sticky top-0 left-0 z-50 bg-white p-5 rounded-xl">
                        <div className="text-xl font-bold text-gray-800 leading-[22.4px] lg:text-3xl lg:leading-[26.88px]">
                            {resellPropertiesDetail?.title}
                        </div>
                        <div className="text-md font-bold text-gray-800 leading-[22.4px]  lg:leading-[26.88px]">
                            {resellPropertiesDetail?.address}
                        </div>
                    </div>

                    {/* IMAGE SECTION  */}
                    <div className="grid grid-cols-12 gap-5 lg:h-[418px]">
                        <div className="col-span-12 lg:col-span-7">
                            <div className="relative h-[220px] lg:h-[418px]">
                                <Image
                                    src={resellPropertiesDetail?.images?.[0] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl object-cover"
                                />
                            </div>
                        </div>
                        <div className="col-span-12 grid grid-cols-2 gap-5 lg:col-span-5">
                            <div className="relative h-[124px] lg:h-full">
                                <Image
                                    src={resellPropertiesDetail?.images?.[1] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl object-cover"
                                />
                            </div>
                            <div className="relative">
                                <Image
                                    src={resellPropertiesDetail?.images?.[2] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl object-cover"
                                />
                                <div
                                    className="absolute flex h-full w-full cursor-pointer items-center justify-center rounded-2xl bg-black text-white opacity-60 lg:hidden"
                                    onClick={() => setImageCarousel(true)}
                                >
                                    <p className="text-base font-medium leading-[17.92]">
                                        See more photos
                                    </p>
                                </div>
                            </div>
                            <div className="relative">
                                <Image
                                    src={resellPropertiesDetail?.images?.[3] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl object-cover"
                                />
                            </div>
                            <div className="relative">
                                <Image
                                    src={resellPropertiesDetail?.images?.[4] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl object-cover"
                                />
                                <div
                                    className="absolute flex h-full w-full cursor-pointer items-center justify-center rounded-2xl bg-black text-white opacity-60"
                                    onClick={() => setImageCarousel(true)}
                                >
                                    <p className="text-base font-medium leading-[17.92]">
                                        See more photos
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div className="mt-6 flex h-full w-full flex-col gap-4 lg:flex-row lg:gap-6">
                        <div className="flex flex-1 flex-col gap-4 lg:gap-5 overflow-x-auto">




                            {/* PRICE SECTION */}
                            <div className="bg-white p-5 rounded-xl">

                                <div className="grid grid-cols-2 ssm:grid-cols-4 gap-4">
                                    <BasicDetailComp name="Price" value={resellPropertiesDetail?.price} />
                                    <BasicDetailComp name="Area" value={`${resellPropertiesDetail?.plotArea}${resellPropertiesDetail?.plotAreaUnit}`} />
                                    {resellPropertiesDetail?.propertyFacing && <BasicDetailComp name="Property Facing" value={resellPropertiesDetail?.propertyFacing} />}
                                    {resellPropertiesDetail?.propertyOwnership && <BasicDetailComp name="Property Ownership" value={resellPropertiesDetail?.propertyOwnership} />}
                                    {resellPropertiesDetail?.propertyPostedBy && <BasicDetailComp name="Property Posted By" value={resellPropertiesDetail?.propertyPostedBy} />}
                                    {resellPropertiesDetail?.propertyType && <BasicDetailComp name="Property Type" value={resellPropertiesDetail?.propertyType} />}



                                    <BasicDetailComp name="Width Of Facing Road" value={`${resellPropertiesDetail?.widthOfFacingRoad}${resellPropertiesDetail?.widthOfFacingRoadUnit}`} />




                                </div>
                            </div>

                            {/* DESCRIPTION SECTION */}
                            <div className="flex w-full flex-col items-start gap-4 bg-white p-5 rounded-xl">
                                <div className="flex h-[20px] w-full items-center justify-between lg:h-[22px]">
                                    <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-2xl lg:leading-[17.92px]">
                                        Description
                                    </div>
                                    {/* <Image
                                        src="/Arrow-down-simple.svg"
                                        alt="Arrow down "
                                        height={20}
                                        width={20}
                                    /> */}
                                </div>
                                <div
                                    className={`text-sm font-normal leading-[15.68px] text-light-gray lg:text-base lg:leading-[18px] ${readMoreActive ? "" : "line-clamp-4"}`}
                                    dangerouslySetInnerHTML={{
                                        __html: resellPropertiesDetail?.description || "",
                                    }}
                                ></div>
                                <button
                                    className="border-none text-sm font-medium leading-[15.68px] text-[#FE6240] lg:text-base lg:leading-[17.92px]"
                                    onClick={() => {
                                        setReadMoreActive(!readMoreActive);
                                    }}
                                >
                                    {readMoreActive ? "Read Less" : "Read More"}
                                </button>
                            </div>

                            {/* <BrownLine /> */}
                            <div className="flex w-full flex-col items-start gap-3 lg:gap-4 bg-white p-5 rounded-xl">
                                <div className="flex w-full items-center justify-between">
                                    <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                        Details
                                    </div>
                                    <ViewToggle view={viewType} onViewChange={setViewType} />
                                </div>
                                {resellPropertiesDetail?.details &&
                                    typeof resellPropertiesDetail.details === "object" && (
                                        <div className="w-full">
                                            {viewType === "table" ? (
                                                <table className="min-w-full rounded-md bg-white">
                                                    <tbody>
                                                        {fieldsToShow.map(
                                                            (field, index) =>
                                                                resellPropertiesDetail[field] !== null &&
                                                                resellPropertiesDetail[field] !== undefined &&
                                                                resellPropertiesDetail[field] !== "" &&
                                                                resellPropertiesDetail[field] !== 0 && (
                                                                    <tr
                                                                        key={index}
                                                                        className={`flex justify-between p-2 font-banana ${index % 2 == 0
                                                                            ? "bg-[#F4F4F4]"
                                                                            : "bg-white"
                                                                            }`}
                                                                    >
                                                                        <td className="text-xs font-medium leading-[13.44px] text-light-gray">
                                                                            {capitalizeWords(field)}
                                                                        </td>
                                                                        <td className="w-[150px] text-sm font-medium leading-[15.68px] text-cta-darker lg:min-w-[450px]">
                                                                            {renderNewValues(
                                                                                field,
                                                                                resellPropertiesDetail[field],
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ),
                                                        )}
                                                        {Object.entries(resellPropertiesDetail.details).map(
                                                            ([key, value], index) =>
                                                                renderDetails(key, value, index),
                                                        )}
                                                        {ArrayFieldsToShow.map(
                                                            (field, index) =>
                                                                resellPropertiesDetail[field] !== null &&
                                                                resellPropertiesDetail[field] !== undefined &&
                                                                resellPropertiesDetail[field] !== "" &&
                                                                resellPropertiesDetail[field] !== 0 &&
                                                                resellPropertiesDetail[field]?.length > 0 && (
                                                                    <tr
                                                                        key={index}
                                                                        className={`flex justify-between p-2 font-banana ${index % 2 == 0
                                                                            ? "bg-[#F4F4F4]"
                                                                            : "bg-white"
                                                                            }`}
                                                                    >
                                                                        <td className="text-xs font-medium leading-[13.44px] text-light-gray">
                                                                            {capitalizeWords(field)}
                                                                        </td>
                                                                        <td className="w-[150px] text-sm font-medium leading-[15.68px] text-cta-darker lg:min-w-[450px]">
                                                                            {renderNewValues(
                                                                                field,
                                                                                resellPropertiesDetail[field],
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ),
                                                        )}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                                                    {fieldsToShow.map(
                                                        (field, index) =>
                                                            resellPropertiesDetail[field] !== null &&
                                                            resellPropertiesDetail[field] !== undefined &&
                                                            resellPropertiesDetail[field] !== "" &&
                                                            resellPropertiesDetail[field] !== 0 && (
                                                                <div key={index} className="bg-white p-2">
                                                                    <div className="mb-1 text-sm font-medium text-light-gray">
                                                                        {capitalizeWords(field)}
                                                                    </div>
                                                                    <div className="text-base font-medium text-cta-darker">
                                                                        {renderNewListValues(
                                                                            field,
                                                                            resellPropertiesDetail[field],
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ),
                                                    )}

                                                    {Object.entries(resellPropertiesDetail.details).map(
                                                        ([key, value], index) =>
                                                            renderListDetails(key, value, index),
                                                    )}

                                                    {ArrayFieldsToShow.map(
                                                        (field, index) =>
                                                            resellPropertiesDetail[field] !== null &&
                                                            resellPropertiesDetail[field] !== undefined &&
                                                            resellPropertiesDetail[field] !== "" &&
                                                            resellPropertiesDetail[field] !== 0 &&
                                                            resellPropertiesDetail[field]?.length > 0 && (
                                                                <div key={index} className="bg-white p-2">
                                                                    <div className="mb-1 text-sm font-medium text-light-gray">
                                                                        {capitalizeWords(field)}
                                                                    </div>
                                                                    <div className="text-base font-medium text-cta-darker">
                                                                        {renderNewListValues(
                                                                            field,
                                                                            resellPropertiesDetail[field],
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ),
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                            </div>
                            {/* <BrownLine /> */}

                            {/* AMINITIES SECTION */}
                            <div className="flex w-full flex-col items-start gap-3 lg:gap-4 bg-white p-5 rounded-xl">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Amenities
                                </div>
                                <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-6">
                                    {resellPropertiesDetail?.amenities?.map((amenity) => {
                                        return (
                                            <div
                                                className="flex items-center gap-2"
                                                key={amenity?._id}
                                            >
                                                <Image
                                                    src={amenity?.icon}
                                                    height={24}
                                                    width={24}
                                                    alt={amenity?.description}
                                                />

                                                <p className="text-xs">{amenity?.name}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {resellPropertiesDetail?.brochure?.length > 0 && (
                                <>
                                    <BrownLine />
                                    <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                        <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                            Brochures
                                        </div>
                                        <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-5">
                                            {resellPropertiesDetail?.brochure?.map(
                                                (element, index) => {
                                                    return (
                                                        <a
                                                            href={element} // Use the link from the `element`
                                                            target="_blank" // Open in a new tab
                                                            rel="noopener noreferrer" // Security for external links
                                                            key={index} // Unique key for each item
                                                        >
                                                            <div
                                                                className="flex items-center gap-2"
                                                                key={index}
                                                            >
                                                                <Image
                                                                    src="https://indlay-assets.s3.ap-south-1.amazonaws.com/important/pdf_icon.png"
                                                                    height={32}
                                                                    width={32}
                                                                    alt={"brochure"}
                                                                />
                                                                {`Brochure-${index + 1}`}
                                                            </div>
                                                        </a>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}

                            {resellPropertiesDetail?.incentives?.length > 0 && (
                                <>
                                    <BrownLine />
                                    <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                        <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                            Incentives
                                        </div>
                                        <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-5">
                                            {resellPropertiesDetail?.incentives?.map(
                                                (element, index) => {
                                                    return (
                                                        <a
                                                            href={element} // Use the link from the `element`
                                                            target="_blank" // Open in a new tab
                                                            rel="noopener noreferrer" // Security for external links
                                                            key={index} // Unique key for each item
                                                        >
                                                            <div
                                                                className="flex items-center gap-2"
                                                                key={index}
                                                            >
                                                                <Image
                                                                    src="https://indlay-assets.s3.ap-south-1.amazonaws.com/important/pdf_icon.png"
                                                                    height={32}
                                                                    width={32}
                                                                    alt={"incentive"}
                                                                />
                                                            </div>
                                                        </a>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}

                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-3 p-5 rounded-xl bg-white ">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Locations
                                </div>
                                {mapLoaded &&
                                    resellPropertiesDetail?.lat &&
                                    resellPropertiesDetail?.lng && (
                                        <PropertyLocation
                                            lat={resellPropertiesDetail?.lat}
                                            lng={resellPropertiesDetail?.lng}
                                        />
                                    )}
                            </div>



                        </div>

                        {/* CONTACT US SECTION */}
                        {/* <div className="sticky top-0 flex h-max min-w-[350px] flex-col gap-5 rounded-2xl border border-basic px-4 py-5 lg:w-[350px] bg-white ">
                            <div className="flex flex-col gap-4">
                                <div className="text-xl font-medium leading-[22.4px]">
                                    Get in touch
                                </div>
                                <div className="flex flex-col gap-3">
                                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                        <Image
                                            src="/DefaultDP.webp"
                                            height={20}
                                            width={20}
                                            alt="Default DP"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter your name"
                                            value={queryName}
                                            onChange={(e) => {
                                                setQueryName(e.target.value);
                                            }}
                                            className="border-none bg-transparent outline-none"
                                        />
                                    </div>
                                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                        <Image
                                            src="/PhoneIcon.svg"
                                            height={20}
                                            width={20}
                                            alt="Phone number icon"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter phone number"
                                            value={queryNumber}
                                            onChange={(e) => {
                                                setQueryNumber(e.target.value);
                                            }}
                                            className="border-none bg-transparent outline-none"
                                        />
                                    </div>
                                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                        <Image
                                            src="/AtTheRate.svg"
                                            height={20}
                                            width={20}
                                            alt="At the rate icon"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter your email"
                                            value={queryEmail}
                                            onChange={(e) => {
                                                setQueryEmail(e.target.value);
                                            }}
                                            className="border-none bg-transparent outline-none"
                                        />
                                    </div>
                                </div>

                                <button className="flex h-14 w-full items-center justify-center gap-6 rounded-70 border border-cta-darker bg-cta-darker text-white">
                                    <div className="font-medium leading-[15.68px] lg:leading-[17.92px]">
                                        Submit
                                    </div>
                                    <GoArrowRight className="h-6 w-6" />
                                </button>
                            </div>
                        </div> */}
                    </div>

                    <div className="sticky bottom-0 flex h-[100px] items-center  rounded-xl bg-white px-5 shadow-[0_0_15px_rgba(0,0,0,0.2)] justify-center gap-10">
                        <button
                            className=" rounded-70 border border-basic bg-basic px-4 py-2 text-cta-darker flex items-center justify-center gap-8"
                            onClick={() => Router.back()}
                        >

                            <FaArrowLeftLong ></FaArrowLeftLong>
                            <span>Back to properties</span>
                        </button>

                        {
                            !individualProperty?.isApproved && userRole === 'admin' && <button
                                className=" rounded-70 border border-cta bg-cta px-4 py-2 text-white"
                                onClick={() => handlePublish(!individualProperty?.isReadyToPublish)}
                            >
                                Ready to Publish
                            </button>
                        }

                    </div>
                </div>
            </div>
        </>
    )}
    </div>

};

export default DraftProperty;


// <div className="sticky bottom-0 flex h-[100px] items-center  rounded-xl bg-white px-5 shadow-[0_0_15px_rgba(0,0,0,0.2)] justify-center gap-10">
//     <button
//         className=" rounded-70 border border-basic bg-basic px-4 py-2 text-cta-darker flex items-center justify-center gap-8"
//         onClick={() => Router.back()}
//     >

//         <FaArrowLeftLong ></FaArrowLeftLong>
//         <span>Back to properties</span>
//     </button>


//     <button
//         className=" rounded-70 border border-cta bg-cta px-4 py-2 text-white"
//         onClick={() => handlePublish(!individualProperty?.isReadyToPublish)}
//     >

//         {
//             individualProperty?.isReadyToPublish ? "Not Ready to publish" : "Ready to Publish"
//         }
//     </button>
// </div>