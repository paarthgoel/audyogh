"use client";
import BrownLine from "@/components/atoms/BrownLine";
import Image from "next/image";
import React, { MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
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
import Loader from "@/components/atoms/Loader";
import { capitalizeWords } from "@/utils/stringFunctions";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ViewToggle } from "@/components/TogglePropertyView/Toggle";
import { plotSizeOptions } from "@/testdata/site-data";

import { FaMinus } from "react-icons/fa";
import QueryModal from "@/components/atoms/QueryModal";
import WrapperComp from "@/components/atoms/WrapperComp";
import GetInTouchModal from "@/components/atoms/GetInTouchModal"

const fieldsToShow: (keyof IndividualPropertyInterface)[] = [
  "price",
  "nearestHighway",
  "nearestAirport",
  "nearestRailway",
  "nearestSeaPort",
  "parkArea",
  "nearestCity",
  "parkOwnership",
];

const ArrayFieldsToShow: (keyof IndividualPropertyInterface)[] = [
  "plotSize",
  "categoryOfIndustries",
  "greenRating",
  "parkType",
];

const fieldsToAddKm: string[] = [
  "nearestHighwayDistance",
  "nearestAirportDistance",
  "nearestRailwayDistance",
  "nearestSeaPortDistance",
  "nearestCityDistance",
];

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
  parkType: string[];
  parkOwnership: string;
  plotSize: number[] | any;
  categoryOfIndustries: string[];
  images: string[];
  amenities: {
    _id: string;
    name: string;
    icon: string;
    description: string;
  }[];
  details: {
    [key: string]:
    | number
    | string
    | { [key: number]: number }
    | { [key: string]: string[] };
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

const Property = () => {
  const { addToCompareListData, isInCompareList, removeFromCompareListData } =
    UseAppContext();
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
      parkType: [],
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

  const { getPropertyBySlug, properties } = useUserPropertyContext();
  const [readMoreActive, setReadMoreActive] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [imageCarousel, setImageCarousel] = useState<Boolean>(false);
  const [loader, setLoader] = useState<Boolean>(true);
  const [mapLoaded, setMapLoaded] = useState(true);

  const [queryName, setQueryName] = useState<string>("");
  const [queryEmail, setQueryEmail] = useState<string>("");
  const [queryNumber, setQueryNumber] = useState<string>("");
  const [viewType, setViewType] = useState<"table" | "list">("list");
  const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState<boolean>(false)


  const pathname = usePathname();
  const slug = pathname.split("/").pop();

  useEffect(() => {
    (async () => {
      if (slug) {
        const data = await getPropertyBySlug(slug);
        console.log("Data", data);
        setIndividualProperty(data);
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

  const handleAddToCompareList = () => {
    addToCompareListData(individualProperty);
    toast.success("Property added to compare list");
  };

  const handleRemovalFromCompareList = () => {
    removeFromCompareListData(individualProperty?._id);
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

  const renderListValue = (val: unknown): React.ReactNode => {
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

  const renderDetails = (key: string, value: any, index: number) => {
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
            {value as string | number}
          </td>
        </tr>
      );
    }
  };

  const renderListDetails = (key: string, value: any, index: number) => {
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
            {value as string | number}
          </div>
        </div>
      );
    }
  };

  const renderNewValues = (key: string, value: any): string | JSX.Element => {
    if (key === "plotSize") {
      if (Array.isArray(value)) {
        // sort the array in ascending order
        value.sort((a: number, b: number) => a - b);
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
        return `${value} ${individualProperty?.parkAreaUnit}`;
      }

      return capitalizeWords(value.toString());
    }
  };

  const renderNewListValues = (
    key: string,
    value: any,
  ): string | JSX.Element => {
    if (key === "plotSize") {
      if (Array.isArray(value)) {
        // sort the array in ascending order
        value.sort((a: number, b: number) => a - b);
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
        return `${value} ${individualProperty?.parkAreaUnit}`;
      }

      return capitalizeWords(value.toString());
    }
  };


  return loader && !mapLoaded ? (
    <Loader />
  ) : (
    <div className="bg-primary-50">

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
      <WrapperComp overFlow="">
        <div
          className={`relative transform transition-transform duration-500 ease-in-out `}
        >
          <div className="h-full w-full bg-primary-50/50 py-[22px]  lg:py-8">



            <div className="pt-6  flex h-full w-full flex-col gap-4 lg:flex-row lg:gap-6">
              <div className="flex flex-1 justify-start flex-col gap-4 lg:gap-5">
                <div className="flex  flex-col xl:flex-row gap-5 max-h-fit xl:h-[418px]">
                  <div className="flex-1 w-full">
                    <div className="relative h-[400px] xl:h-[418px]">
                      <Image
                        src={individualProperty?.images?.[0] || "/DefaultDP.webp"}
                        alt={"Property Image"}
                        fill
                        className="w-full h-full object-cover rounded-2xl"
                      />
                    </div>
                  </div>
                  {
                    individualProperty?.images?.length > 1 && <div className="w-full xl:w-[200px] xxl:w-[280px] h-fit xl:h-[200px] xl:min-h-full">
                      <div className="relative h-[124px] lg:h-full rounded-2xl overflow-hidden">
                        <Image
                          src={individualProperty?.images?.[1] || "/DefaultDP.webp"}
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
                  individualProperty?.images?.length > 2 ? <div className="relative">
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
                <div className="sticky  top-[60px] lg:top-[110px] z-999 left-0 rounded-xl bg-white px-5 pt-5 shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                  <div className="flex h-[42px] w-full justify-between lg:h-[53px]">
                    <div className="flex h-full flex-col justify-between gap-2">
                      <div className="flex flex-row items-start justify-start gap-2">
                        {individualProperty?.logo && (
                          <div className="relative h-[20px] w-[20px] lg:h-[25px] lg:w-[25px]">
                            <Image
                              src={individualProperty?.logo}
                              fill
                              alt="Verified"
                              className="rounded-sm"
                            />
                          </div>
                        )}
                        {/* <Image
                                            src={individualProperty?.logo}
                                            fill
                                            alt="Verified"
                                            className="rounded-sm"
                                        /> */}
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

                  <SectionNavigation />
                </div>
                {/* DESCRIPTION SECTION */}
                <div id="description" className="flex w-full flex-col items-start gap-4 rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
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
                {/* DETAIL SECTION */}
                <div id="detail" className="flex w-full flex-col items-start gap-4 rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                      Details
                    </div>
                    <ViewToggle view={viewType} onViewChange={setViewType} />
                  </div>
                  {individualProperty?.details &&
                    typeof individualProperty.details === "object" && (
                      <div className="w-full">
                        {viewType === "table" ? (
                          <table className="min-w-full rounded-md bg-white">
                            <tbody>
                              {fieldsToShow.map(
                                (field, index) =>
                                  individualProperty[field] !== null &&
                                  individualProperty[field] !== undefined &&
                                  individualProperty[field] !== "" &&
                                  individualProperty[field] !== 0 && (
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
                                          individualProperty[field],
                                        )}
                                      </td>
                                    </tr>
                                  ),
                              )}
                              {Object.entries(individualProperty.details).map(
                                ([key, value], index) =>
                                  renderDetails(key, value, index),
                              )}
                              {ArrayFieldsToShow.map(
                                (field, index) =>
                                  individualProperty[field] !== null &&
                                  individualProperty[field] !== undefined &&
                                  individualProperty[field] !== "" &&
                                  individualProperty[field] !== 0 &&
                                  individualProperty[field]?.length > 0 && (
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
                                          individualProperty[field],
                                        )}
                                      </td>
                                    </tr>
                                  ),
                              )}
                            </tbody>
                          </table>
                        ) : (
                          <div className="grid gap-3  md:grid-cols-2 lg:grid-cols-4  ">
                            {fieldsToShow.map(
                              (field, index) =>
                                individualProperty[field] !== null &&
                                individualProperty[field] !== undefined &&
                                individualProperty[field] !== "" &&
                                individualProperty[field] !== 0 && (
                                  <div key={index} className="bg-white p-2 max-h-fit ">
                                    <div className="mb-1 text-sm font-medium text-light-gray ">
                                      {capitalizeWords(field)}
                                    </div>
                                    <div className="text-base font-medium text-cta-darke">
                                      {renderNewListValues(
                                        field,
                                        individualProperty[field],
                                      )}
                                    </div>
                                  </div>
                                ),
                            )}

                            {Object.entries(individualProperty.details).map(
                              ([key, value], index) =>
                                renderListDetails(key, value, index),
                            )}

                            {ArrayFieldsToShow.map(
                              (field, index) =>
                                individualProperty[field] !== null &&
                                individualProperty[field] !== undefined &&
                                individualProperty[field] !== "" &&
                                individualProperty[field] !== 0 &&
                                individualProperty[field]?.length > 0 && (
                                  <div key={index} className="bg-white p-2">
                                    <div className="mb-1 text-sm font-medium text-light-gray ">
                                      {capitalizeWords(field)}
                                    </div>
                                    <div className="text-base font-medium text-cta-darker">
                                      {renderNewListValues(
                                        field,
                                        individualProperty[field],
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
                <BrownLine />
                {/* <div className="flex w-full flex-col items-start gap-4 rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                <div className="flex items-center mb-8 text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                  Amenities
                </div>
                <div className="grid w-full grid-cols-3 gap-2 text-cta-darker lg:grid-cols-6">
                  {individualProperty?.amenities?.map((amenity: any) => {
                    return (
                      <div
                        className="flex items-center gap-2 flex-col"
                        key={amenity?._id}
                      >
                        <Image
                          src={amenity?.icon}
                          height={32}
                          width={32}
                          alt={amenity?.description}
                        />
                        <p className="text-s">{amenity?.name}</p>
                      </div>
                    );
                  })}
                </div>
              </div> */}

                {/* AMINITIES SECTION */}
                <div id="amenities" className="flex w-full flex-col items-start gap-4 rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)] bg-white  rounded-xl">
                  <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                    Amenities
                  </div>
                  <div className="grid w-full grid-cols-2 ssm:grid-cols-3 gap-4 text-cta-darker lg:grid-cols-6">
                    {individualProperty?.amenities?.map((amenity) => {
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

                {individualProperty?.brochure.length > 0 && (
                  <>
                    <BrownLine />
                    <div className="flex w-full flex-col items-start gap-4 rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                      <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                        Brochures
                      </div>
                      <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-5">
                        {individualProperty?.brochure?.map(
                          (element: any, index: number) => {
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

                {individualProperty?.incentives.length > 0 && (
                  <>
                    <BrownLine />
                    <div className="flex w-full flex-col items-start gap-4 rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
                      <div className="flex items-center text-base font-medium leading-[22.4px] lg:text-xl lg:leading-[17.92px]">
                        Incentives
                      </div>
                      <div className="grid w-full grid-cols-3 gap-4 text-cta-darker lg:grid-cols-5">
                        {individualProperty?.incentives?.map(
                          (element: any, index: number) => {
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
                                  {`Incentives-${index + 1}`}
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
                <div id="location" className="flex w-full flex-col items-start gap-3  rounded-xl p-5 bg-white shadow-[0px_10px_18px_rgba(2,45,66,0.3)]">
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
              </div>
              {/*CONTACT SECTION */}
              <GetInTouchModal setBookAVisitModalVisibility={() => setBookAVisitModalVisibility(true)} propertyDetail={individualProperty} />
            </div>
          </div>
        </div>
        {/* MODAL CONFIG */}
        <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} />
      </WrapperComp>
    </div>
  );
};


interface Section {
  id: string;
  label: string;
}

const SectionNavigation = () => {
  const [activeSection, setActiveSection] = useState<string>('description');
  const [manualScroll, setManualScroll] = useState<boolean>(false);
  const observer: MutableRefObject<IntersectionObserver | null> = useRef(null);
  const navHeight: number = 60;
  const scrollTimeout: MutableRefObject<NodeJS.Timeout | null> = useRef(null);

  const sections: Section[] = [
    { id: 'description', label: 'Description' },
    { id: 'detail', label: 'Detail' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'location', label: 'Location' },
    // { id: 'near-by-property', label: 'Near By Property' },
  ];

  const handleTabClick = (sectionId: string): void => {
    setManualScroll(true);
    setActiveSection(sectionId);
    const section = document.getElementById(sectionId);

    if (section) {
      window.scrollTo({
        top: section.offsetTop - 200,
        behavior: 'smooth'
      });
    }

    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);

    scrollTimeout.current = setTimeout(() => {
      setManualScroll(false);
    }, 1000);
  };

  useEffect(() => {
    const handleIntersection = (entries: IntersectionObserverEntry[]): void => {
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
      if (section) observer.current?.observe(section);
    });

    return () => {
      sections.forEach(({ id }) => {
        const section = document.getElementById(id);
        if (section) observer.current?.unobserve(section);
      });
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, [manualScroll]);

  return (
    <div className="sticky top-0 z-[999] bg-white shadow-sm" style={{ height: navHeight }}>
      <div className="container mx-auto h-full">
        <nav className="flex h-full items-center overflow-x-auto">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => handleTabClick(section.id)}
              className={`whitespace-nowrap flex-1 px-4 pt-2 text-sm font-medium transition-colors ${activeSection === section.id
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
