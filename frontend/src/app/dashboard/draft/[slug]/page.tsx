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

const fieldsToShow: (keyof IndividualPropertyInterface)[] = [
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

const fieldsToAddKm: string[] = [
    "nearestHighwayDistance",
    "nearestAirportDistance",
    "nearestRailwayDistance",
    "nearestSeaPortDistance",
    "nearestCityDistance",
]

interface IndividualPropertyInterface {
    _id: string;
    title: string;
    slug: string;
    description: string;
    price: number;
    address: string;
    lat: number;
    lng: number;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    mainImage: string;
    isReadyToPublish: boolean;
    isBestSeller: boolean;
    postedData: string;
    logo: string;
    brochure: string[];
    incentives: string[];
    greenRating: string[];
    nearestHighway: string;
    nearestAirport: string;
    nearestRailway: string;
    nearestSeaPort: string;
    nearestCity: string;
    nearestHighwayDistance: number;
    nearestAirportDistance: number;
    nearestRailwayDistance: number;
    nearestSeaPortDistance: number;
    nearestCityDistance: number;
    parkArea: number;
    parkAreaUnit: string;
    parkOwnership: string;
    plotSize: number[];
    categoryOfIndustries: string[];
    images: string[];
    amenities: {
        _id: string;
        name: string;
        icon: string;
        description: string;
    }[];
    details: {
        [key: string]: number | string | { [key: number]: number; } | { [key: string]: string[] };
    };
}

const containerStyle = {
    width: "100%",
    height: "400px", // Default for smaller screens
};

const PropertyLocation = ({ lat, lng }: { lat: number; lng: number }) => {
    const center = useMemo(() => ({ lat, lng }), []);
    return (
        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={10}>
            <Marker position={center} />
        </GoogleMap>
    );
};

const DraftProperty = () => {
    const [individualProperty, setIndividualProperty] =
        useState<IndividualPropertyInterface>({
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

    const { getPropertyBySlug, properties, updatePropertyStatus } =
        usePropertyContext();
    const [readMoreActive, setReadMoreActive] = useState<boolean>(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [imageCarousel, setImageCarousel] = useState<Boolean>(false);
    const [loader, setLoader] = useState<Boolean>(true);
    const [setCredLoader, setLoaderCred] = useState<Boolean>(true);
    const [mapLoaded, setMapLoaded] = useState(true);

    const [queryName, setQueryName] = useState<string>("");
    const [queryEmail, setQueryEmail] = useState<string>("");
    const [queryNumber, setQueryNumber] = useState<string>("");
    const [isPropertyOwner, setIsPropertyOwner] = useState<boolean>(false);
    const pathname = usePathname();
    const slug = pathname.split("/").pop();

    const Router = useRouter();
    const userId = Cookies.get("id");
    const userRole = Cookies.get("role");

    const handlePublish = async (value: boolean) => {
        const data = await updatePropertyStatus(individualProperty, value);
        Router.back();
    };

    useEffect(() => {
        (async () => {
            if (slug) {
                const data = await getPropertyBySlug(slug);
                setIndividualProperty(data);

                if (userId === data?.agent_id || userRole === "admin") {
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

    const renderValue = (val: unknown): React.ReactNode => {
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

    const renderDetails = (key: string, value: any, index: number) => {
        if (key === 'numericDetails') {
            return Object.entries(value).map(([key1, val], index1) => (
                <tr
                    key={index1}
                    className={`p-2 flex justify-between font-banana ${index1 % 2 !== 0 ? 'bg-[#F4F4F4]' : 'bg-white'
                        }`}
                >
                    <td className="text-light-gray font-medium text-xs leading-[13.44px]">
                        {capitalizeWords(FilterNumericEnums[key1 as any])}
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
                        {value as string | number}
                    </td>
                </tr>
            );
        }
    };



    const renderNewValues = (key: string, value: any): string | JSX.Element => {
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



    return <div> {loader && !mapLoaded ? (
        <Loader />
    ) : !isPropertyOwner ? (
        <div className="flex h-full w-full items-center justify-center">
            You aren't allow to visit this page
        </div>
    ) : (
        isPropertyOwner && !loader && mapLoaded && <>
            {imageCarousel && (
                <div className="fixed top-0 z-1000 flex h-screen w-full flex-col items-center justify-between gap-20 overflow-hidden bg-black bg-opacity-50 p-4 backdrop-blur-lg">
                    <div className="flex h-max w-full flex-row justify-end">
                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-basic bg-white"
                            onClick={() => setImageCarousel(false)}
                        >
                            <RxCross2 className="h-6 w-6 text-cta-darker" />
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        {individualProperty?.images &&
                            individualProperty?.images.map((image: any, index: any) => {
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
                <div className="h-full w-full bg-white px-5 py-[22px] lg:px-15 lg:py-8">
                    <div className="grid grid-cols-12 gap-5 lg:h-[418px]">
                        <div className="col-span-12 lg:col-span-7">
                            <div className="relative h-[220px] lg:h-[418px]">
                                <Image
                                    src={individualProperty?.images?.[0] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl"
                                />
                            </div>
                        </div>
                        <div className="col-span-12 grid grid-cols-2 gap-5 lg:col-span-5">
                            <div className="relative h-[124px] lg:h-full">
                                <Image
                                    src={individualProperty?.images?.[1] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl"
                                />
                            </div>
                            <div className="relative">
                                <Image
                                    src={individualProperty?.images?.[2] || "/DefaultDP.webp"}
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
                            </div>
                            <div className="relative">
                                <Image
                                    src={individualProperty?.images?.[3] || "/DefaultDP.webp"}
                                    alt={"Property Image"}
                                    fill
                                    className="w-full rounded-2xl"
                                />
                            </div>
                            <div className="relative">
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
                            </div>
                        </div>
                    </div>

                    <div className="relative mt-6 flex h-full w-full flex-col gap-4 lg:flex-row lg:gap-6">
                        <div className="flex flex-1 flex-col gap-4 lg:gap-5">
                            <div className="flex h-[42px] w-full justify-between lg:h-[53px]">
                                <div className="flex h-full flex-col justify-between gap-2">
                                    <div className="flex flex-row justify-start items-start gap-2">


                                        <div className="relative h-[20px] w-[20px] lg:h-[25px] lg:w-[25px]">

                                            <Image
                                                src={individualProperty?.logo}
                                                fill
                                                alt="Verified"
                                                className="rounded-sm"
                                            />
                                        </div>

                                        <div className="text-xl font-medium leading-[22.4px] lg:text-2xl lg:leading-[26.88px]">
                                            {individualProperty?.title}
                                        </div>

                                    </div>
                                    <div className="text-sm font-normal leading-[15.68px] text-light-gray lg:text-base lg:leading-[17.92px]">
                                        {individualProperty?.address}
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    {/* <div className='border border-basic bg-basic rounded-70 h-9 w-9 flex justify-center items-center'>
                                            <Image src="/Heart.svg" height={36} width={36} alt='Heart' />
                                        </div> */}
                                    <div className="flex h-9 w-9 items-center justify-center rounded-70 border border-basic bg-basic">
                                        <Image
                                            src="/Share.svg"
                                            height={20}
                                            width={20}
                                            alt="Share"
                                        />
                                    </div>
                                </div>
                            </div>
                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-4">
                                <div className="flex h-[20px] w-full items-center justify-between lg:h-[22px]">
                                    <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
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
                                    className={`text-sm font-normal leading-[15.68px] text-light-gray lg:text-base lg:leading-[17.92px] ${readMoreActive ? "" : "line-clamp-4"}`}
                                    dangerouslySetInnerHTML={{
                                        __html: individualProperty?.description || "",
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
                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Details
                                </div>
                                {individualProperty?.details &&
                                    typeof individualProperty.details === "object" && (
                                        <div className="w-full">
                                            <table className="min-w-full rounded-md bg-white">
                                                <tbody>
                                                    {fieldsToShow.map((field, index) => (

                                                        individualProperty[field] !== null && individualProperty[field] !== undefined && individualProperty[field] !== "" && individualProperty[field] !== 0 && <tr
                                                            key={index}
                                                            className={`p-2 flex justify-between  font-banana ${index % 2 == 0 ? 'bg-[#F4F4F4]' : 'bg-white'}`}
                                                        >
                                                            <td className="text-light-gray font-medium text-xs leading-[13.44px]">
                                                                {capitalizeWords(field)}
                                                            </td>
                                                            <td className="text-cta-darker lg:min-w-[450px] w-[150px] text-sm leading-[15.68px] font-medium">
                                                                {renderNewValues(field, individualProperty[field])}
                                                            </td>
                                                        </tr>


                                                    ))}
                                                    {Object.entries(individualProperty.details).map(([key, value], index) =>
                                                        renderDetails(key, value, index)
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                            </div>
                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Facilities
                                </div>
                                <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-6">
                                    {individualProperty?.amenities?.map((amenity: any) => {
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

                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Brochures
                                </div>
                                <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-6">
                                    {individualProperty?.brochure?.map((element: any, index: number) => {
                                        return (
                                            <div
                                                className="flex items-center gap-2"
                                                key={index}
                                            >
                                                <Image
                                                    src={element}
                                                    height={80}
                                                    width={80}
                                                    alt={"Brochure"}
                                                    className="rounded-xl"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>


                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-3 lg:gap-4">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Incentives
                                </div>
                                <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-6">
                                    {individualProperty?.incentives?.map((element: any, index: number) => {
                                        return (
                                            <div
                                                className="flex items-center gap-2"
                                                key={index}
                                            >
                                                <Image
                                                    src={element}
                                                    height={80}
                                                    width={80}
                                                    alt={"Incentive"}
                                                    className="rounded-xl"
                                                />

                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <BrownLine />
                            <div className="flex w-full flex-col items-start gap-3">
                                <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                                    Locations
                                </div>
                                {mapLoaded &&
                                    individualProperty?.lat &&
                                    individualProperty?.lng && (
                                        <PropertyLocation
                                            lat={individualProperty?.lat}
                                            lng={individualProperty?.lng}
                                        />
                                    )}
                            </div>
                            <BrownLine />

                        </div>
                        {/* <div className="sticky top-0 flex h-max min-w-[350px] flex-col gap-5 rounded-2xl border border-basic px-4 py-5 lg:w-[350px]">
                            <div className="text-xl font-medium leading-[22.4px]">
                                Hello we are here to answer all your queries !!
                            </div>
                            <div className="flex h-9 gap-3">
                                <button className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta px-3 py-2 text-secondary">
                                    <IoMdAdd className="h-5 w-5" />
                                    <p className="text-sm">Compare</p>
                                </button>

                                <a className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-basic bg-basic px-3 py-2 cursor-pointer" href={`tel:${individualProperty?.contactPhone}`}>
                                    <FiPhoneCall className="h-5 w-5" />
                                    <p className="whitespace-nowrap text-sm">Book a visit</p>
                                </a>
                            </div>
                            <div className="w-full border border-basic"></div>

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


                        <button
                            className=" rounded-70 border border-cta bg-cta px-4 py-2 text-white"
                            onClick={() => handlePublish(!individualProperty?.isReadyToPublish)}
                        >

                            {
                                individualProperty?.isReadyToPublish ? "Not Ready to publish" : "Ready to Publish"
                            }
                        </button>
                    </div>
                </div>


            </div>
        </>
    )}
    </div>

};

export default DraftProperty;
