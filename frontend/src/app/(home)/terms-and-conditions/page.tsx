"use client";
import React from "react";
import { tnsData } from "@/testdata/tns-data";
import { UseAppContext } from "@/context";

import dynamic from "next/dynamic";
const Loader = dynamic(() => import("@/components/atoms/Loader"));

const TermsAndCondition: React.FC = () => {
  const { pageLoading, setPageLoading } = UseAppContext();

  React.useEffect(() => {
    setPageLoading(false);
  }, []);
  return pageLoading ? (
    <Loader />
  ) : (
    <div className="w-full min-w-[350px] p-5 lg:px-15">
      <div className="mb-7 flex flex-col text-start font-medium py-5">
        <p className="font-youth text-[24px] font-medium leading-[28.8px] lg:text-[32px] lg:leading-[38.4px]">
          Privacy Policy
        </p>
        <p className="text-[14px] font-normal leading-[15.68px] text-[#9B9EA6] lg:text-[16px] lg:leading-[17.92px]">
          Last updated on{" "}
          <span className="font-medium text-black">Oct 6th 2024</span>
        </p>
      </div>

      <div className="flex flex-col-reverse gap-10 lg:flex-row">
        <div className="flex flex-col gap-10">
          {tnsData.map((section, index) => (
            <div key={index} className="flex flex-col gap-6">
              <h1 className="text-[24px] font-medium leading-[26.88px]">
                {section.heading}
              </h1>
              <p className="text-[16px] font-medium leading-[17.92px] text-[#9B9EA6]">
                {section.note}
              </p>
            </div>
          ))}
        </div>

        <div>
          <h1 className="mb-3 min-w-[400px] gap-[16px] text-[20px] font-medium leading-[22.4px] lg:gap-6 lg:text-[24px] lg:leading-[26.88px]">
            Table of contents
          </h1>
          <ul className="text-[16px] font-medium leading-[17.92px] lg:text-[20px] lg:leading-[22.4px]">
            {tnsData.map((section, index) => (
              <li key={index} className="mb-4">
                <a href={`#${section.heading}`}>
                  {index + 1}. {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TermsAndCondition;
