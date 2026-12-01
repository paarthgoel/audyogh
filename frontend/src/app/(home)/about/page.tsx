"use client";

import React, { useEffect } from "react";

import dynamic from "next/dynamic";
import { UseAppContext } from "@/context";
import Loader from "@/components/atoms/Loader";
import WrapperComp from "@/components/atoms/WrapperComp";

const AboutMission = dynamic(
  () => import("@/components/AboutPageComponents/AboutMission/AboutMission"),
);
const AboutPageHero = dynamic(
  () => import("@/components/AboutPageComponents/AboutPageHero/AboutPageHero"),
);
const AboutService = dynamic(
  () => import("@/components/AboutPageComponents/AboutService/AboutService"),
);
const VideoComponent = dynamic(
  () => import("@/components/VideoComponent/VideoComponent"),
);
const AboutUs = dynamic(() => import("@/components/AboutUs/AboutUs"));
const TrustedCompanies = dynamic(
  () => import("@/components/TrustedCompanies/TrustedCompanies"),
);

const About = () => {
  const { pageLoading, setPageLoading } = UseAppContext();
  useEffect(() => {
    setPageLoading(false);
  }, []);
  return pageLoading ? (
    <Loader />
  ) : (
    <div className="w-full">
      <WrapperComp>

        <div className="h-[432px] lg:h-[926px]">
          <AboutPageHero />
        </div>
        <AboutMission />
        <VideoComponent />
        <AboutService />
        <AboutUs />
      </WrapperComp>
      <TrustedCompanies />
    </div>
  );
};

export default About;
