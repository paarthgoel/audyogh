"use client";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { servicesData } from "@/testdata/service-data";
import { useUserServicesContext } from "@/context/userServicesContext";
import WrapperComp from "../atoms/WrapperComp";
const ServicesItem = dynamic(
  () => import("@/components/ServicesComponent/ServicesItem"),
);
const SingleHeading = dynamic(
  () => import("@/components/atoms/SingleHeading/SingleHeading"),
);

interface ServiceData {
  icon: string;
  service_name: string;
}

const ServicesComponent = () => {
  const [serviceDataList, setServiceDataList] = useState<ServiceData[]>([]);
  const { fetchServiceCategory, loading, services } = useUserServicesContext();
  console.log("service category>>>>>>>", services);



  useEffect(() => {
    setServiceDataList(servicesData);
    fetchServiceCategory()
  }, []);
  return (
    <div className="mt-[60px] lg:mt-20 relative -z-0">
      <WrapperComp >
        <SingleHeading firstLine="Navigate seamlessly with our" secondLine="exclusive services" />

        <div className="flex gap-[24px] overflow-auto scrollbar-hidden mt-6 p-5 ">
          {services?.map((data: any) => (
            <ServicesItem {...data} />
          ))}
        </div>
      </WrapperComp>
    </div>
  );
};

export default ServicesComponent;
