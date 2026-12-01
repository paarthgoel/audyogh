"use client";
import React, { useEffect, useState } from "react";
import { GoArrowRight } from "react-icons/go";
import { useRouter } from "next/navigation";
import { pageTypeEnums, ROUTES } from "@/utils/navigation";
import { PropertiesDataInterface } from "@/utils/allInterfaces";
const VerticalProperty = dynamic(
  () => import("@/components/Listing/VerticalProperty"),
);

import dynamic from "next/dynamic";
import QueryModal from "../atoms/QueryModal";
import WrapperComp from "../atoms/WrapperComp";
const Loader = dynamic(() => import("@/components/atoms/Loader"));
const SingleHeading = dynamic(
  () => import("@/components/atoms/SingleHeading/SingleHeading"),
);

const filtersOptions = ["All Properties", "Best Sellers", "Latest Properties"];

const Listing = ({ data }: { data: PropertiesDataInterface[] }) => {
  const router = useRouter();
  const [listData, setListData] = useState<PropertiesDataInterface[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>("");
  const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState<boolean>(false);
  const [queryPage, setQueryPage] = useState<string>('');

  const [showFilteredData, setShowFilteredData] = useState<
    PropertiesDataInterface[]
  >([]);
  const [loading, setLoading] = useState(false); // Loading state

  useEffect(() => {
    setListData(data);
    setSelectedFilter("All Properties");
    setShowFilteredData(data);
  }, []);

  const handleSelectFilter = (filter: string) => {
    setLoading(true);
    setSelectedFilter(filter);

    if (filter === "All Properties") {
      setShowFilteredData(listData);
    } else if (filter === "Best Sellers") {
      const bestSellers = listData?.filter((item) => item.isBestSeller);
      setShowFilteredData(bestSellers);
    } else if (filter === "Latest Properties") {
      const latestProperties = [...listData].reverse();
      setShowFilteredData(latestProperties);
    }
    setLoading(false);
  };

  const handleAddToCompareList = (id: string) => {
    // Add the property to the compare list
  };

  console.log("showFilteredData", showFilteredData);
  return (
    <>
      <WrapperComp>
        <div className="mt-[60px] flex flex-col gap-10  lg:mt-20 ">

          <div className="flex flex-col items-center gap-4">
            <SingleHeading
              firstLine="Discover our finest properties"
              secondLine="tailored for you"
            />
            <div className="scrollbar-hidden flex w-full gap-2 overflow-y-auto lg:w-max">
              {filtersOptions?.map((filter) => {
                return (
                  <div
                    className={`cursor-pointer whitespace-nowrap rounded-70 border border-basic px-3 py-1 text-sm leading-[15.68px] ${selectedFilter === filter ? "bg-primary text-secondary" : "bg-secondary hover:bg-basic"} ${loading ? "cursor-not-allowed" : ""}`}
                    onClick={() => handleSelectFilter(filter)}
                  >
                    {filter}
                  </div>
                );
              })}
            </div>
          </div>

          {loading ? (
            <Loader />
          ) : (
            <div className="scrollbar-hidden flex w-full gap-4 overflow-y-auto sm:grid sm:grid-cols-2 sm:gap-6 lg:grid lg:grid-cols-3 xl:grid-cols-4">
              {showFilteredData?.length > 0 &&
                showFilteredData
                  ?.slice(0, 8)
                  .map((data) => (
                    <VerticalProperty
                      setBookAVisitModalVisibility={setBookAVisitModalVisibility}
                      key={data._id}
                      {...data}
                      onPropertyClick={handleAddToCompareList}
                      setQueryPage={setQueryPage}
                    />
                  ))}
            </div>
          )}

          <div className="flex items-center justify-center py-5 ssm:py-10">
            <button
              className="flex items-center justify-center gap-3 rounded-70 border border-basic bg-secondary px-3 py-2 text-base font-medium text-cta-darker transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]"
              onClick={() => router.push(ROUTES.LISTING)}
            >
              <p className="text-sm">View all</p>
              <GoArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </WrapperComp>
      <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} type={pageTypeEnums[2]} page={queryPage} />
    </>


  );
};

export default Listing;
