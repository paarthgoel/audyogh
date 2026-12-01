"use client";
import BrownLine from "@/components/atoms/BrownLine";
import QueryModal from "@/components/atoms/QueryModal";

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
import { UseAppContext } from "@/context";
import { usePathname } from "next/navigation";
import { useUserPropertyContext } from "@/context/UserPropertyContext";
import { useUserResellPropertyContext } from "@/context/userResellPropertyContext";
import Loader from "@/components/atoms/Loader";
import { capitalizeWords } from "@/utils/stringFunctions";
import { pageTypeEnums } from "@/utils/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ViewToggle } from "@/components/TogglePropertyView/Toggle";
import { plotSizeOptions } from "@/testdata/site-data";
import { FaMinus } from "react-icons/fa";
import Link from "next/link";
import WrapperComp from "@/components/atoms/WrapperComp";
import GetInTouchModal from "../../../../../components/atoms/GetInTouchModal";


const fieldsToShow = [
    "price",
    "nearestHighway",
    "nearestAirport",
    "nearestRailway",
    "nearestSeaPort",
    "parkArea",
    "nearestCity",
    "parkOwnership",
];

const ArrayFieldsToShow = [
    "plotSize",
    "categoryOfIndustries",
    "greenRating",
];

const fieldsToAddKm = [
    "nearestHighwayDistance",
    "nearestAirportDistance",
    "nearestRailwayDistance",
    "nearestSeaPortDistance",
    "nearestCityDistance",
];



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

const Property = () => {
    const { addToCompareListData, removeFromCompareListData, pageLoading, setPageLoading } =
        UseAppContext();
    const { getResellPropertyBySlug } = useUserResellPropertyContext();
    const [resellPropertiesDetail, setResellPropertyDetail] = useState({});

    const [readMoreActive, setReadMoreActive] = useState(false);
    const [imageCarousel, setImageCarousel] = useState(false);
    const [loader, setLoader] = useState(true);
    const [mapLoaded, setMapLoaded] = useState(true);

    const [queryName, setQueryName] = useState("");
    const [queryEmail, setQueryEmail] = useState("");
    const [queryNumber, setQueryNumber] = useState("");
    const [viewType, setViewType] = useState("list");

    //NEW CODE 
    const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState(false)


    const { resellProperties } = useUserResellPropertyContext()


    const pathname = usePathname();
    const slug = pathname.split("/").pop();





    useEffect(() => {
        fetchResellPropertyDetail()
        setPageLoading(false)
    }, [slug]);

    const fetchResellPropertyDetail = async () => {

        if (slug) {

            try {
                const result = await getResellPropertyBySlug(slug)
                setResellPropertyDetail(result?.resellProperty)
            } catch (error) {
                console.log('errror>>>>>', error)
            }
        }
    }


    const [randomProperties, setRandomProperties] = useState([]);

    useEffect(() => {
        if (resellProperties?.length > 0) {
            const shuffled = [...resellProperties].sort(() => 0.5 - Math.random()); // Shuffle array
            setRandomProperties(shuffled.slice(0, 5)); // Get first 5 items
        }
    }, [resellProperties?.length]);

    const [currentIndex, setCurrentIndex] = useState(0);
    const handlePrev = () => {
        setCurrentIndex((prev) =>
            prev === 0
                ? (resellPropertiesDetail?.images?.length || 1) - 1 // Use a default length of 1
                : prev - 1,
        );
    };

    const handleNext = () => {
        setCurrentIndex((prev) =>
            prev === (resellPropertiesDetail?.images?.length || 1) - 1 // Use a default length of 1
                ? 0
                : prev + 1,
        );
    };

    const handleAddToCompareList = () => {
        addToCompareListData(resellPropertiesDetail);
        toast.success("Property added to compare list");
    };

    const handleRemovalFromCompareList = () => {
        removeFromCompareListData(resellPropertiesDetail?._id);
        toast.success("Property removed from compare list");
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

    const renderListValue = (val) => {
        if (typeof val === "string" || typeof val === "number") {
            return val;
        } else if (Array.isArray(val)) {
            return (
                <div style={{ whiteSpace: "pre-wrap" }}>
                    {capitalizeWords(val.join("\n"))}
                </div>
            );
        } else if (val && typeof val === "object") {
            return (
                <div style={{ whiteSpace: "pre-wrap" }}>
                    {Object.entries(val)
                        .map(([key, value]) => `${capitalizeWords(key)}: ${value}`)
                        .join("\n")}
                </div>
            );
        }
        return null; // Handle unexpected types gracefully
    };

    const renderDetails = (key, value, index) => {
        if (key === "numericDetails") return;
        else if (key === "otherDetails") {
            return Object.entries(value).map(([key2, val], index2) => (
                <tr
                    key={index2}
                    className={`flex justify-between p-2 font-banana ${index2 % 2 !== 0 ? "bg-[#F4F4F4]" : "bg-white"
                        }`}
                >
                    <td className="text-xs font-medium leading-[13.44px] text-light-gray">
                        {capitalizeWords(key2)}
                    </td>
                    <td className="w-[150px] text-sm font-medium leading-[15.68px] text-cta-darker lg:w-[450px]">
                        {renderValue(val)}
                    </td>
                </tr>
            ));
        } else if (key === "selectedDetails") {
            return;
        } else {
            return (
                <tr
                    key={index}
                    className={`flex justify-between p-2 font-banana ${index % 2 !== 0 ? "bg-[#F4F4F4]" : "bg-white"
                        }`}
                >
                    <td className="text-xs font-medium leading-[13.44px] text-light-gray">
                        {capitalizeWords(key)}
                    </td>
                    <td className="w-[150px] text-sm font-medium leading-[15.68px] text-cta-darker lg:min-w-[450px]">
                        {value}
                    </td>
                </tr>
            );
        }
    };

    const renderListDetails = (key, value, index) => {
        if (key === "numericDetails") {
            return;
        } else if (key === "otherDetails") {
            return Object.entries(value).map(([key2, val], index2) => (
                <div className="bg-white p-2">
                    <div key={index2} className="mb-2">
                        <div className="mb-1 text-sm font-medium text-light-gray">
                            {capitalizeWords(key2)}
                        </div>
                        <div className="text-base font-medium text-cta-darker">
                            {renderListValue(val)}
                        </div>
                    </div>
                </div>
            ));
        } else if (key === "selectedDetails") {
            return;
        } else {
            return (
                <div key={index} className="mb-2">
                    <div className="mb-1 text-sm font-medium text-light-gray">
                        {capitalizeWords(key)}
                    </div>
                    <div className="text-base font-medium text-cta-darker">
                        {value}
                    </div>
                </div>
            );
        }
    };

    const renderNewValues = (key, value) => {
        if (key === "plotSize") {
            if (Array.isArray(value)) {
                // sort the array in ascending order
                value.sort((a, b) => a - b);
                return value
                    .map(
                        (val) =>
                            plotSizeOptions.find((option) => option.key === val)?.value,
                    )
                    .join(", ");
            }
        }
        if (Array.isArray(value)) {
            // Join array values with a comma
            return capitalizeWords(value.join(", "));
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

            if (key === "parkArea") {
                return `${value} ${resellPropertiesDetail?.parkAreaUnit}`;
            }

            return capitalizeWords(value.toString());
        }
    };

    const renderNewListValues = (
        key,
        value,
    ) => {
        if (key === "plotSize") {
            if (Array.isArray(value)) {
                // sort the array in ascending order
                value.sort((a, b) => a - b);
                // render the values as a list
                return (
                    <div style={{ whiteSpace: "pre-wrap" }}>
                        {value
                            .map((val) => {
                                return plotSizeOptions.find((option) => option.key === val)
                                    ?.value;
                            })
                            .join("\n")}
                    </div>
                );
            }
        }
        if (Array.isArray(value)) {
            // Join array values with a comma
            return (
                <div style={{ whiteSpace: "pre-wrap" }}>
                    {capitalizeWords(value.join("\n"))}
                </div>
            );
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

            if (key === "parkArea") {
                return `${value} ${resellPropertiesDetail?.parkAreaUnit}`;
            }

            return capitalizeWords(value.toString());
        }
    };

    const priceSectionData = [
        { name: 'Price', value: '2.05cr' },
        { name: 'Area', value: '500sq.m' },
        { name: 'Property Facing', value: 'West' },
        { name: 'Ownership', value: 'owner' },

    ]

    const BasicDetailComp = ({ name = '', value = '' }) => {
        return (<div className="space-y-2 ">
            <p className="text-gray-400 font-medium text-[14px] leading-none">{name}</p>
            <p className="text-cta font-bold text-[18px] leading-none">
                {value}
            </p>
        </div>)
    }


    return loader && pageLoading && !mapLoaded ? (
        <Loader />
    ) : (
        <>
            {imageCarousel && (
                <div className="fixed top-0 z-1000 flex h-screen w-full flex-col items-center justify-between gap-20 overflow-hidden bg-black bg-opacity-50 p-4 backdrop-blur-lg">
                    <div className="flex h-max w-full flex-row justify-end">
                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-white border border-basic "
                            onClick={() => setImageCarousel(false)}
                        >
                            <RxCross2 className="h-6 w-6 text-cta-darker " />
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        {resellPropertiesDetail?.images &&
                            resellPropertiesDetail?.images.map((image, index) => {
                                // Determine positioning
                                const isCurrent = index === currentIndex;
                                const isPrev =
                                    index ===
                                    (currentIndex - 1 + resellPropertiesDetail?.images?.length) %
                                    resellPropertiesDetail?.images?.length;
                                const isNext =
                                    index ===
                                    (currentIndex + 1) % resellPropertiesDetail?.images?.length;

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
            <div className="bg-primary-50">
                <WrapperComp
                    overFlow=""
                    className={`relative `}
                >

                    <div className="h-full min-w-full flex flex-col  bg-primary-50/30 py-[22px]  lg:py-8">

                        {/* TITTLE SECTION */}
                        <div className="mb-5 space-y-1 sticky top-0 left-0 z-50 bg-white p-5 rounded-xl">
                            <div className="text-xl font-bold text-gray-800 leading-[22.4px] lg:text-3xl lg:leading-[26.88px]">
                                {resellPropertiesDetail?.title}
                            </div>
                            <div className="text-md font-bold text-gray-800 leading-[22.4px]  lg:leading-[26.88px]">
                                {resellPropertiesDetail?.address}
                            </div>
                        </div>

                        {/* IMAGE SECTION 
                    <div className="grid grid-cols-12 gap-5 lg:h-[418px]">
                        <div className="col-span-12 lg:col-span-7">
                            <div className="relative h-[220px] lg:h-[418px]">
                                <Image
                                    src={resellPropertiesDetail?.images?.[0] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl"
                                />
                            </div>
                        </div>
                        <div className="col-span-12 grid grid-cols-2 gap-5 lg:col-span-5">
                            {
                                resellPropertiesDetail?.images?.[1] ? <div className="relative h-[124px] lg:h-full">
                                    <Image
                                        src={resellPropertiesDetail?.images?.[1] || "/DefaultDP.webp"}
                                        alt={"Property Image"}
                                        fill
                                        className="w-full rounded-2xl"
                                    />
                                </div> : <div></div>
                            }

                            {
                                resellPropertiesDetail?.images?.length > 4 ? <div className="relative">
                                    <Image
                                        src={resellPropertiesDetail?.images?.[2] || "/DefaultDP.webp"}
                                        alt={"Property Image"}
                                        fill
                                        className="w-full rounded-2xl"
                                    />
                                    <div
                                        className="absolute flex h-full w-full cursor-pointer items-center justify-center rounded-2xl bg-black text-white opacity-60 lg:hidden"
                                        onClick={() => setImageCarousel(true)}
                                    >
                                        <p className="text-base font-medium leading-[17.92]">
                                            See more photos
                                        </p>
                                    </div>
                                </div> : <div></div>
                            }

                            {
                                resellPropertiesDetail?.images?.[3] ? <div className="relative">
                                    <Image
                                        src={resellPropertiesDetail?.images?.[3] || "/DefaultDP.webp"}
                                        alt={"Property Image"}
                                        fill
                                        className="w-full rounded-2xl"
                                    />
                                </div> : <div></div>
                            }

                            {
                                resellPropertiesDetail?.images?.length > 4 ? <div className="relative">
                                    <Image
                                        src={resellPropertiesDetail?.images?.[4] || "/DefaultDP.webp"}
                                        alt={"Property Image"}
                                        fill
                                        className="w-full rounded-2xl"
                                    />
                                    <div
                                        className="absolute flex h-full w-full cursor-pointer items-center justify-center rounded-2xl bg-black text-white opacity-60"
                                        onClick={() => setImageCarousel(true)}
                                    >
                                        <p className="text-base font-medium leading-[17.92]">
                                            See more photos
                                        </p>
                                    </div>
                                </div> : <div></div>
                            }
                        </div>
                    </div> */}


                        <div className="mt-6 flex h-full w-full flex-col gap-4 lg:flex-row lg:gap-6 ">
                            <div className="flex  flex-col gap-4 lg:gap-5  w-full lg:w-[calc(100%-350px)] h-full">
                                <div className="flex  flex-col xl:flex-row gap-5 max-h-fit xl:h-[418px]">
                                    <div className="flex-1 w-full">
                                        <div className="relative h-[400px] xl:h-[418px]">
                                            <Image
                                                src={resellPropertiesDetail?.images?.[0] || "/DefaultDP.webp"}
                                                alt={"Property Image"}
                                                fill
                                                className="w-full h-full object-cover rounded-2xl"
                                            />
                                        </div>
                                    </div>
                                    {
                                        resellPropertiesDetail?.images?.length > 1 && <div className="w-full xl:w-[200px] xxl:w-[280px] h-fit xl:h-[200px] xl:min-h-full">
                                            <div className="relative h-[124px] lg:h-full rounded-2xl overflow-hidden">
                                                <Image
                                                    src={resellPropertiesDetail?.images?.[1] || "/DefaultDP.webp"}
                                                    alt={"Property Image"}
                                                    fill
                                                    className="w-full  object-cover"
                                                />
                                                <div
                                                    className="cursor-pointer absolute flex justify-center items-center h-full w-full  top-0 left-0 bg-black/50 text-white  "
                                                    onClick={() => setImageCarousel(true)}
                                                >
                                                    <p className="text-base font-medium leading-[17.92]">
                                                        See more photos
                                                    </p>
                                                </div>
                                            </div>
                                            {/* {
                  resellPropertiesDetail?.images?.length > 2 ? <div className="relative">
                    <Image
                      src={individualProperty?.images?.[1] || "/DefaultDP.webp"}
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
                  </div> : <div></div>
                } */}

                                            {/* <div className="relative">
                  <Image
                    src={individualProperty?.images?.[3] || "/DefaultDP.webp"}
                    alt={"Property Image"}
                    fill
                    className="w-full rounded-2xl"
                  />
                </div>
                {
                  individualProperty?.images?.length > 4 ? <div className="relative">
                    <Image
                      src={individualProperty?.images?.[4] || "/DefaultDP.webp"}
                      alt={"Property Image"}
                      fill
                      className="w-full rounded-2xl"
                    />
                    <div
                      className="absolute flex h-full w-full cursor-pointer items-center justify-center rounded-2xl bg-black text-white opacity-60"
                      onClick={() => setImageCarousel(true)}
                    >
                      <p className="text-base font-medium leading-[17.92]">
                        See more photos
                      </p>
                    </div>
                  </div> : <div></div>
                } */}

                                        </div>
                                    }
                                </div>
                                {/* <BrownLine /> */}


                                {/* PRICE SECTION */}
                                <div className=" pt-5  rounded-xl relative">

                                    <div className="grid grid-cols-2 ssm:grid-cols-4 gap-4">
                                        <BasicDetailComp name="Price" value={resellPropertiesDetail?.price} />
                                        <BasicDetailComp name="Area" value={`${resellPropertiesDetail?.plotArea}${resellPropertiesDetail?.plotAreaUnit}`} />
                                        <BasicDetailComp name="Property Facing" value={resellPropertiesDetail?.propertyFacing} />
                                        <BasicDetailComp name="Property Ownership" value={resellPropertiesDetail?.propertyOwnership} />

                                        <BasicDetailComp name="Property PostedBy" value={resellPropertiesDetail?.propertyPostedBy} />

                                        <BasicDetailComp name="Property Type" value={resellPropertiesDetail?.propertyType} />
                                        <BasicDetailComp name="Width Of Facing Road" value={`${resellPropertiesDetail?.widthOfFacingRoad}${resellPropertiesDetail?.widthOfFacingRoadUnit}`} />
                                        <BasicDetailComp name="Posted By" value={resellPropertiesDetail?.propertyPostedBy} />



                                    </div>
                                </div>
                                <div className=" sticky  top-[80px] lg:top-[110px] z-999  min-w-[350px]  ">
                                    <SectionNavigation />
                                </div>


                                {/* DESCRIPTION SECTION */}
                                <div id="description" className="flex w-full flex-col items-start gap-4 bg-white p-5 rounded-xl shadow-[0px_10px_18px_rgba(2,45,66,0.3)] ">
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


                                <div id="detail" className="flex w-full flex-col items-start gap-3 lg:gap-4 bg-white p-5 rounded-xl shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                                    <div className="flex w-full items-center justify-between">
                                        <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-2xl lg:leading-[17.92px]">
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


                                {/* AMINITIES SECTION */}
                                <div id="amenities" className="flex w-full flex-col  items-start gap-3 lg:gap-4 bg-white p-5 rounded-xl shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                                    <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-2xl lg:leading-[17.92px]">
                                        Amenities
                                    </div>
                                    <div className="grid w-full grid-cols-2 ssm:grid-cols-3 gap-2 ssm:gap-4 text-cta-darker lg:grid-cols-6">
                                        {resellPropertiesDetail?.amenities?.map((amenity) => {
                                            return (
                                                <div
                                                    className="flex items-center flex-col justify-center gap-2 bg-primary-50 px-14 py-5 rounded-xl"
                                                    key={amenity?._id}
                                                >
                                                    <Image
                                                        src={amenity?.icon}
                                                        height={34}
                                                        width={34}
                                                        alt={amenity?.description}
                                                    />

                                                    <p className="text-[16px] text-center leading-4 text-nowrap">{amenity?.name}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {resellPropertiesDetail?.brochure?.length > 0 && (
                                    <>
                                        <BrownLine />
                                        <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                            <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-2xl lg:leading-[17.92px]">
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
                                            <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-2xl lg:leading-[17.92px]">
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
                                {/* LOCATION SECTION */}
                                <div id="location" className="flex w-full flex-col items-start gap-3 p-5 rounded-xl bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)] ">
                                    <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-2xl lg:leading-[17.92px]">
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

                                <div id="near-by-property" className="p-5 rounded-xl bg-white space-y-5  shadow-[0px_10px_18px_rgba(2,45,66,0.3)] ">
                                    <h1 className="text-2xl font-bold text-gray-800 font-banana ">Nearby Property For Sell</h1>
                                    <div style={{ scrollbarWidth: 'none' }} className="flex  w-full flex-col items-start gap-3  overflow-x-auto">

                                        <div className="flex  gap-5  py-5">
                                            {
                                                randomProperties?.map((property, index) => (
                                                    <CardComp propertyData={property} key={index} />
                                                ))
                                            }
                                        </div>
                                    </div>
                                </div>


                            </div>


                            {/* CONTACT US SECTION */}
                                 <GetInTouchModal setBookAVisitModalVisibility={() => setBookAVisitModalVisibility(true)} propertyDetail={resellPropertiesDetail} />
                        </div>
                    </div>
                </WrapperComp>
            </div>

            {/* MODAL CONFIG */}
            <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} page={pathname} type={pageTypeEnums[3]} />
        </>
    );
};



const CardComp = ({ propertyData = {} }) => {

    return (
        <Link href={`/resale-properties/${propertyData?.slug}`} className="w-full  bg-primary-50 rounded-xl min-w-[350px]  overflow-hidden border border-gray-200 cursor-pointer duration-300 hover:shadow-[0px_0px_20px_rgba(0,0,0,0.5)] p-2">
            {/* Image Section */}
            <div className="relative">
                <img
                    src={propertyData?.images?.[0]} // Replace with a real image URL
                    alt="Apartment"
                    className="w-full h-[180px] object-cover rounded-xl"
                />

            </div>

            {/* Content Section */}
            <div className="pt-3">
                <h3 className="text-[14px] font-bold  font-banana capitalize text-gray-800 leading-none">
                    {propertyData?.title}
                </h3>


                <p className="text-[12px] text-gray-500 leading-none mt-1">
                    {propertyData?.address}
                </p>
                {/* <p className="text-sm text-gray-500 mt-1 capitalize">property name</p>
                <p className="text-sm text-gray-500 mt-1 capitalize">park name</p> */}
                <div className="mt-2">
                    <p className="text-[14px] font-bold text-indigo-700 leading-none">₹{propertyData?.price}</p>
                    <p className="text-[12px] font-bold leading-none mt-1 ">₹{propertyData?.plotArea}/{propertyData?.plotAreaUnit}</p>
                </div>
                <p className="mt-2 text-[12px] text-gray-800 bg-primary-100 px-2 py-1 rounded-b-xl ">
                    Posted on date 17 Nov 2023
                </p>
            </div>
        </Link>
    );
};


const SectionNavigation = () => {
    const [activeSection, setActiveSection] = useState('description');
    const [manualScroll, setManualScroll] = useState(false);
    const observer = useRef(null);
    const navHeight = 80; // Adjust this to match your navigation height
    const scrollTimeout = useRef(null);

    const sections = [
        { id: 'description', label: 'Description' },
        { id: 'detail', label: 'Detail' },
        { id: 'amenities', label: 'Amenities' },
        { id: 'location', label: 'Location' },
        { id: 'near-by-property', label: 'Near By Property' },
    ];

    const handleTabClick = (sectionId) => {
        setManualScroll(true);
        setActiveSection(sectionId);
        const section = document.getElementById(sectionId);
        if (section) {
            window.scrollTo({
                top: section.offsetTop - 100,
                behavior: 'smooth'
            });
        }

        if (scrollTimeout.current) clearTimeout(scrollTimeout.current);

        scrollTimeout.current = setTimeout(() => {
            setManualScroll(false);
        }, 1000);
    };

    useEffect(() => {
        const handleIntersection = (entries) => {
            if (manualScroll) return;

            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    setActiveSection(entry.target.id);
                }
            });
        };

        observer.current = new IntersectionObserver(handleIntersection, {
            root: null,
            rootMargin: `-${navHeight}px 0px -30% 0px`,
            threshold: [0.2, 0.5, 0.8]
        });

        sections.forEach(({ id }) => {
            const section = document.getElementById(id);
            if (section) observer.current.observe(section);
        });

        return () => {
            sections.forEach(({ id }) => {
                const section = document.getElementById(id);
                if (section) observer.current.unobserve(section);
            });
            if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
        };
    }, [manualScroll]);

    return (
        <div className="sticky top-0 z-[999] bg-white  shadow-[0px_10px_18px_rgba(2,45,66,0.3)]" style={{ height: navHeight }}>
            <div className=" h-full px-4">
                <nav className="flex h-full items-center overflow-x-auto">
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            onClick={() => handleTabClick(section.id)}
                            className={`whitespace-nowrap flex-1 px-4 py-2 text-sm font-medium transition-colors ${activeSection === section.id
                                ? 'border-t-4 border-cta text-cta'
                                : 'text-gray-500 border-t-4 hover:text-cta'
                                }`}
                        >
                            {section.label}
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
};


export default Property;
