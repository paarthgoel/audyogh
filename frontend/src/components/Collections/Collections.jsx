"use client";
import React from "react";
import { GoArrowRight } from "react-icons/go";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/navigation";
import WrapperComp from "../atoms/WrapperComp";
const CollectionItem = dynamic(() => import("./CollectionItem"));
const HeadingAndButton = dynamic(
  () => import("../atoms/HeadingAndButton/HeadingAndButton"),
);

const Collections = () => {
  const router = useRouter();
  return (
    <div className="mt-[60px] lg:mt-20">
      <WrapperComp>
 <div className="pt-5">

      <HeadingAndButton heading="Explore Our Collections">
        <div className="flex p-2">
          <button className="flex items-center justify-center gap-3 rounded-70 border border-basic bg-secondary px-3 py-2 text-base font-medium text-cta-darker transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]" onClick={() => router.push(ROUTES.LISTING)}>
            <p className="text-sm">View all</p>
            <GoArrowRight className="h-5 w-5" />
          </button>
        </div>
      </HeadingAndButton>
 </div>

      <CollectionItem />
      </WrapperComp>

      {/* <div className="mt-10 flex justify-center">
        <button className="flex items-center justify-center gap-3 rounded-70 border border-basic bg-secondary px-3 py-2 text-base font-medium text-cta-darker transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]" onClick={() => router.push(ROUTES.LISTING)}>
          <p className="text-sm">View all</p>
          <GoArrowRight className="h-5 w-5" />
        </button>
      </div> */}
    </div>
  );
};

export default Collections;
