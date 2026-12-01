"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import { GoArrowRight, GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { pageTypeEnums, ROUTES } from "@/utils/navigation";
import { useUserPropertyContext } from "@/context/UserPropertyContext";
import QueryModal from "../atoms/QueryModal";
import Image from "next/image";
import WrapperComp from "../atoms/WrapperComp";

const HeadingAndButton = dynamic(
  () => import("@/components/atoms/HeadingAndButton/HeadingAndButton"),
);
const VerticalProperty = dynamic(
  () => import("@/components/Listing/VerticalProperty"),
);

interface ListValueData {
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
  parkArea: number;
  parkAreaUnit: string;
  parkType: string[];
  images: string[];
  amenities: {
    _id: string;
    name: string;
    icon: string;
    description: string;
  }[];
  details: {
    [key: string]: number | string | boolean;
  };
}

interface Props {
  heading: string;
}

const ListingLine = (data: Props) => {
  const { returnAllProperties, properties } = useUserPropertyContext();
  const router = useRouter();
  const [listData, setListData] = useState<ListValueData[]>([]);
  const trackScrollRef = useRef<HTMLDivElement>(null);
  const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState<boolean>(false)
  const [queryPage, setQueryPage] = useState<string>('');


  const handleScrollRight = () => {
    if (trackScrollRef.current) {
      trackScrollRef.current.scrollBy({
        left: 1000,
        behavior: "smooth",
      });
    }
  };
  const handleScrollLeft = () => {
    if (trackScrollRef.current) {
      trackScrollRef.current.scrollBy({
        left: -1000,
        behavior: "smooth",
      });
    }
  };

  const handleAddToCompareList = (id: string) => {
    // Add the property to the compare list

  };

  useEffect(() => {
    (async () => {
      const data = await returnAllProperties();
      setListData(data?.properties);
    })();
  }, []);
  return (
    <div className="mt-[60px] lg:mt-20 ">
      <WrapperComp>
        <div className="pt-5 w-full">
          <HeadingAndButton heading={data?.heading}>
            <div className="flex items-center gap-4 ">
              <button
                className="flex h-12 w-12 items-center justify-center rounded-full border border-basic transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]"
                onClick={handleScrollLeft}
              >
                <GoArrowLeft className="h-6 w-6 text-cta-darker" />
              </button>
              <button
                className="flex h-12 w-12 items-center justify-center rounded-full border border-basic transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]"
                onClick={handleScrollRight}
              >
                <GoArrowRight className="h-6 w-6 text-cta-darker" />
              </button>
            </div>
          </HeadingAndButton>
        </div>

        <div
          className="scrollbar-hidden mt-10 flex gap-5 overflow-y-auto lg:overflow-hidden"
          ref={trackScrollRef}
        >
          {listData?.map((data) => {
            return (
              <VerticalProperty
                key={data?._id}
                {...data}
                onPropertyClick={handleAddToCompareList}
                setBookAVisitModalVisibility={setBookAVisitModalVisibility}
                setQueryPage={setQueryPage}
              />
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-center lg:hidden">
          <button
            className="flex items-center justify-center gap-3 rounded-70 border border-basic bg-secondary px-3 py-2 text-base font-medium text-cta-darker"
            onClick={() => router.push(ROUTES.LISTING)}
          >
            <p className="text-sm">View all</p>
            <GoArrowRight className="h-5 w-5" />
          </button>
        </div>
      </WrapperComp>

      {/* MODAL CONFIG */}
      <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} type={pageTypeEnums[2]} page={queryPage} />
    </div>
  );
};

export default ListingLine;
