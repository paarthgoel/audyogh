import React, { Dispatch, SetStateAction } from "react";
import { IoMdAdd } from "react-icons/io";
import { FiPhoneCall } from "react-icons/fi";
import Image from "next/image";

import { UseAppContext } from "@/context";
import { FaMinus } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import dynamic from 'next/dynamic';
const LoadingImage = dynamic(() => import('@/components/atoms/LoadingImage'));
const Tooltip = dynamic(() => import('@/components/atoms/ToolTip'));


interface VerticalPropertyProps {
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
  parkArea: number;
  parkAreaUnit: string;
  isBestSeller: boolean;
  postedData: string;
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
  onPropertyClick: (id: string) => void;
  setBookAVisitModalVisibility: Dispatch<SetStateAction<boolean>>;
  setQueryPage: Dispatch<SetStateAction<string>>;
}

const VerticalProperty = (data: VerticalPropertyProps) => {

  const {
    addToCompareListData,
    isInCompareList,
    removeFromCompareListData,
    setIndividualProperty,
  } = UseAppContext();

  const { onPropertyClick, ...propertyData } = data;

  const router = useRouter();

  const handleShowIndividualProperty = () => {
    setIndividualProperty(propertyData);
    router.push(`${ROUTES.PROPERTY}/${propertyData.slug}`);
  };

  const handleAddToCompareList = () => {
    addToCompareListData(propertyData);
    toast.success("Property added to compare list");
  };

  const handleRemovalFromCompareList = () => {
    removeFromCompareListData(propertyData?._id);
    toast.success("Property removed from compare list");
  };




  return (
    <div
      className="relative my-3 flex h-max min-w-[312px] cursor-pointer flex-col overflow-visible rounded-20 border border-basic bg-secondary transition-all duration-300 ease-in-out hover:shadow-[0_0_30px_rgba(0,0,0,0.08)]"
      onClick={() => handleShowIndividualProperty()}
    >
      <div className="relative h-[180px] min-w-[312px]">
        <LoadingImage
          src={data?.mainImage}
          alt="property-image"
          height={180}
          width={312}
        />

        <div className="absolute left-0 top-0 z-20 flex w-full items-start justify-between p-3">
          {data?.isBestSeller && (
            <div className="rounded-70 bg-bestseller px-2 py-1 text-xs">
              Best Seller
            </div>
          )}
          <div></div>
        </div>
      </div>

      <div className="border-b border-basic p-4">
        <div className="mb-3 flex flex-col">
          <Tooltip tooltipText={data?.title}>
            <p className="font-bold line-clamp-1 text-[16px]">{data?.title}</p>
          </Tooltip>
          <p className="line-clamp-1 text-[12px] font-normal">
            {data?.address}
          </p>
          <p className="text-[12px] font-medium text-cta-darker">{data?.parkArea || 'Request Park Area'} {data?.parkAreaUnit}</p>
        </div>
        <div className="grid text-light-gray">
          <div className="flex items-center gap-1 text-[12px]">
            {data?.parkType?.slice(0, 4).join(", ").split(" Park").join("")}

          </div>
          {/* {data?.amenities?.slice(0, 4).map((amenity) => {
            return (
              <div className="flex items-center gap-1" key={amenity?._id}>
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

          {Array.from({
            length: Math.max(0, 4 - (data?.amenities?.length || 0)),
          }).map((_, index) => {
            return (
              <div key={`placeholder-${index}`} className="invisible">
                Nothing
              </div>
            );
          })} */}
        </div>
      </div>



      <div
        className="flex items-center gap-3 p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {isInCompareList(data._id) ? (
          <button
            className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
            onClick={() => handleRemovalFromCompareList()}
          >
            <FaMinus className="h-5 w-5" />
            <p className="text-sm">Remove</p>
          </button>
        ) : (
          <button
            className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
            onClick={() => handleAddToCompareList()}
          >
            <IoMdAdd className="h-5 w-5" />
            <p className="text-sm">Compare</p>
          </button>
        )}

        <a
          onClick={() => { data.setBookAVisitModalVisibility(true), data.setQueryPage(data.slug) }}
          className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-basic bg-basic py-2"
        // href={`tel:${data?.contactPhone}`}
        >
          <FiPhoneCall className="h-5 w-5" />
          <p className="text-sm">Book a visit</p>
        </a>
      </div>


    </div>

  );
};

export default VerticalProperty;
