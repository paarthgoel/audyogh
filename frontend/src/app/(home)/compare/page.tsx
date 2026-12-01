"use client";
import Tooltip from "@/components/atoms/ToolTip";
import { AppContext } from "@/context";
import { FilterNumericEnums, ROUTES } from "@/utils/navigation";
import { capitalizeWords } from "@/utils/stringFunctions";
import { useRouter } from "next/navigation";
import React, { useContext, useEffect, useRef, useState } from "react";
import { FaMinus } from "react-icons/fa";
import { FiPhoneCall } from "react-icons/fi";
import dynamic from "next/dynamic";
import QueryModal from "@/components/atoms/QueryModal";

const Image = dynamic(() => import("next/image"));
const Loader = dynamic(() => import("@/components/atoms/Loader"));

const fieldsToShow: any[] = [
  "price",
  "nearestHighway",
  "nearestAirport",
  "nearestRailway",
  "nearestSeaPort",
  "parkArea",
  "parkAreaUnit",
  "nearestCity",
  "greenRating",
  "parkOwnership",
];

const fieldsToAddKm: string[] = [
  "nearestHighwayDistance",
  "nearestAirportDistance",
  "nearestRailwayDistance",
  "nearestSeaPortDistance",
  "nearestCityDistance",
];

const ComparePage = () => {
  const [showReadMoreList, setShowReadMoreList] = useState<string[]>([]);
  const [showMoreAmenities, setShowMoreAmenities] = useState<string[]>([]);
  const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState<boolean>(false)

  const {
    compareListData,
    removeFromCompareListData,
    pageLoading,
    setPageLoading,
  } = useContext(AppContext);

  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleShowMore = (id: string) => {
    const fPropertyId = showReadMoreList.find(
      (propertyId) => propertyId === id,
    );
    if (fPropertyId) {
      setShowReadMoreList(
        showReadMoreList.filter((propertyId) => propertyId !== id),
      );
    } else {
      setShowReadMoreList([...showReadMoreList, id]);
    }
  };
  const handleShowMoreAmenities = (id: string) => {
    const fPropertyId = showMoreAmenities.find(
      (propertyId) => propertyId === id,
    );
    if (fPropertyId) {
      setShowMoreAmenities(
        showMoreAmenities.filter((propertyId) => propertyId !== id),
      );
    } else {
      setShowMoreAmenities([...showMoreAmenities, id]);
    }
  };

  const handleScrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: 1000,
        behavior: "smooth",
      });
    }
  };

  const handleScrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: -1000,
        behavior: "smooth",
      });
    }
  };

  const handleShowIndividualProperty = (slug: string) => {
    router.push(`${ROUTES.PROPERTY}/${slug}`);
  };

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
    return null;
  };

  const renderDetails = (
    key: string,
    value: any,
    index: number,
  ): React.ReactNode => {
    if (key === "numericDetails") {
      return Object.entries(value).map(([key1, val], subIndex) => (
        <div
          key={`${index}-${subIndex}`}
          className="flex flex-col gap-3 border-t border-basic py-4"
        >
          <div className="text-base font-medium leading-[17.92px]">
            {capitalizeWords(FilterNumericEnums[key1 as any])}
          </div>
          <div className="text-sm font-normal leading-[15.62px] text-light-gray">
            {renderValue(val)} km
          </div>
        </div>
      ));
    } else if (key === "otherDetails") {
      return Object.entries(value).map(([key2, val], subIndex) => (
        <div
          key={`${index}-${subIndex}`}
          className="flex flex-col gap-3 border-t border-basic py-4"
        >
          <div className="text-base font-medium leading-[17.92px]">
            {capitalizeWords(key2)}
          </div>
          <div className="text-sm font-normal leading-[15.62px] text-light-gray">
            {renderValue(val)}
          </div>
        </div>
      ));
    } else if (key === "selectedDetails") {
      return null; // Skip rendering selectedDetails if not needed
    } else {
      return (
        <div
          key={index}
          className="flex flex-col gap-3 border-t border-basic py-4"
        >
          <div className="text-base font-medium leading-[17.92px]">
            {capitalizeWords(key)}
          </div>
          <div className="text-sm font-normal leading-[15.62px] text-light-gray">
            {renderValue(value)}
          </div>
        </div>
      );
    }
  };

  const renderNewDetails = (key: string, value: any): React.ReactNode => {
    if (fieldsToShow.includes(key)) {
      return (
        <div className="flex flex-col gap-3 border-t border-basic py-4">
          <div className="text-base font-medium leading-[17.92px]">
            {capitalizeWords(key)}
          </div>
          <div className="text-sm font-normal leading-[15.62px] text-light-gray">
            {fieldsToAddKm.includes(key) ? `${value} km` : renderValue(value)}
          </div>
        </div>
      );
    }
    return null;
  };

  useEffect(() => {
    setPageLoading(false);
  }, []);

  return pageLoading ? (
    <Loader />
  ) : (
    <div className="relative px-5 py-10 lg:px-15">
      <div
        className="scrollbar-hidden flex h-[674px] flex-row justify-center gap-6 overflow-x-auto overflow-y-auto lg:overflow-x-hidden"
        ref={scrollRef}
      >
        {compareListData.map((data: any) => {
          return (
            <div className="relative flex h-max min-w-[312px] max-w-[312px] flex-col rounded-20 border border-basic bg-secondary">
              <div className="relative min-h-[180px] w-full">
                <Image
                  src={data?.mainImage || "/testing.png"}
                  alt="property-image"
                  fill
                  className="rounded-t-20"
                />
                <div className="absolute left-0 top-0 z-20 flex w-full items-start justify-between p-3">
                  {data?.isBestSeller && (
                    <div className="rounded-70 bg-bestseller px-2 py-1 text-xs">
                      Best Seller
                    </div>
                  )}
                  <div></div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-500 border-opacity-15 bg-gray-500 backdrop-blur-xl">
                    <Image
                      src="/BinWhite.svg"
                      alt="Heart"
                      height={24}
                      width={24}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent click propagation to parent
                        removeFromCompareListData(data?._id); // Handle delete action
                      }}
                      className="cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="w-full flex-grow flex-col px-4">
                <div className="border-b border-basic py-4">
                  <div className="mb-6 flex flex-col gap-2">
                    <Tooltip tooltipText={data?.title}>
                      <p className="line-clamp-2 text-base">{data?.title}</p>
                    </Tooltip>
                    <p className="h-4 text-xs text-light-gray">
                      {data?.address}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
                      onClick={() => removeFromCompareListData(data?._id)}
                    >
                      <FaMinus className="h-5 w-5" />
                      <p className="text-sm">Remove</p>
                    </button>

                    <a
                      onClick={() => setBookAVisitModalVisibility(true)}
                      className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-basic bg-basic py-2"
                    // href={`tel:${data?.contactPhone}`}
                    >
                      <FiPhoneCall className="h-5 w-5" />
                      <p className="text-sm">Book a visit</p>
                    </a>
                  </div>
                </div>

                <div className="flex h-full min-h-32 flex-col items-start gap-3 py-4 text-light-gray">
                  <div className="grid grid-cols-2 gap-3">
                    {data?.amenities
                      ?.slice(
                        0,
                        showMoreAmenities.includes(data?._id)
                          ? data.amenities.length
                          : 4,
                      )
                      .map((amenity: any) => {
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

                            <p className="line-clamp-1 text-xs">
                              {amenity?.name}
                            </p>
                          </div>
                        );
                      })}
                  </div>

                  {
                    <button
                      className="mt-2 border-none text-start text-sm text-primary outline-none"
                      onClick={() => handleShowMoreAmenities(data?._id)}
                    // disabled={data?.amenities.length <= 4}
                    >
                      {showMoreAmenities.includes(data?._id)
                        ? "Show Less"
                        : "Show More"}
                    </button>
                  }
                </div>

                {/* 
                                <div className='border-t border-basic py-4 flex flex-col gap-3 items-start'>
                                    <div className='font-medium text-base leading-[17.92px]'>Description</div>

                                    <div className={`text-light-gray font-normal text-sm leading-[15.62px] ${showReadMoreList.includes(data?._id) ? "" : "line-clamp-3"}`} dangerouslySetInnerHTML={{ __html: data?.description }}></div>
                                    <button className='border-none text-[#FE6240] font-medium leading-[15.68px]' onClick={() => {
                                        handleShowMore(data?._id)
                                    }}>
                                        {showReadMoreList.includes(data?._id) ? "Read Less" : "Read More"}
                                    </button>

                                </div> */}

                {fieldsToShow.map((key) => renderNewDetails(key, data[key]))}

                {Object.entries(data?.details).map(([key, value], index) =>
                  renderDetails(key, value, index),
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="absolute right-6 top-1/2 hidden h-10 w-10 items-center justify-center rounded-70 border border-basic bg-white lg:flex"
        onClick={handleScrollRight}
      >
        <Image
          src="/Arrow-right.svg"
          height={24}
          width={24}
          alt="Arrow-right"
          className="text-cta-darker"
        />
      </div>

      <div
        className="absolute left-6 top-1/2 hidden h-10 w-10 items-center justify-center rounded-70 border border-basic bg-white lg:flex"
        onClick={handleScrollLeft}
      >
        <Image
          src="/Arrow-left.svg"
          height={24}
          width={24}
          alt="Arrow-right"
          className="text-cta-darker"
        />
      </div>
      {/* MODAL CONFIG */}
      <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} />
    </div>
  );
};

export default ComparePage;
