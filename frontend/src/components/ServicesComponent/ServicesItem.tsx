"use client";
import React from "react";
import { GoArrowRight } from "react-icons/go";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/navigation";

interface ServiceItemProp {
  icon: string;
  title: string;
  slug: string;
}


const ServicesItem = (data: ServiceItemProp) => {
  const router = useRouter()
  return (
    <div onClick={() => router.push(`/services/${data?.slug}`)} className="my-3 flex min-h-[180px] min-w-[168px] cursor-pointer flex-col justify-between rounded-[12px] border-1.5 border-basic bg-secondary transition-all duration-300 ease-in-out hover:scale-[105%] hover:shadow-[0_0_30px_rgba(0,0,0,0.08)] lg:border">
      <div className="ml-3 mt-3">
        <Image src={data?.icon ? data?.icon : 'https://fossip-restaurants-storage.s3.ap-south-1.amazonaws.com/icons/942089.png'} alt="Services" width={48} height={48} />
      </div>
      <div className="flex items-center justify-between px-3 pb-3">
        <p className="max-w-[89px] text-[16px] font-medium leading-[17.92px]">
          {data?.title}
        </p>
        <GoArrowRight className="h-[24px] w-[24px]" />
      </div>
    </div>
  );
};

export default ServicesItem;
