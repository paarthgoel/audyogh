"use client";
import React, { useState, useEffect, Suspense, useRef } from "react";
import dynamic from "next/dynamic";
import { useUserPropertyContext } from "@/context/UserPropertyContext";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DistanceFilters } from "@/utils/navigation";
import useOutsideClick from "@/utils/useOutsideClick";
import { useInView } from "react-intersection-observer";
import { UseAppContext } from "@/context";
import QueryModal from "@/components/atoms/QueryModal";
import Link from "next/link";
import PaginationComp from "@/components/atoms/PaginationComp";
import { FaMinus } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import toast from "react-hot-toast";
import { FiPhoneCall } from "react-icons/fi";
import ViewToggleComp from "@/components/atoms/ViewToggleComp"
import ListViewPropertyCard from "@/components/atoms/ListViewPropertyCard"
import { motion, AnimatePresence } from "framer-motion";

const Loader = dynamic(() => import("@/components/atoms/Loader"));
const OverLay = dynamic(() => import("@/components/atoms/OverLay"));
const ExpandedMap = dynamic(
  () => import("@/components/ListingPageComponents/ExpandedMap/ExpandedMap"),
);
const Image = dynamic(() => import("next/image"));
const FilterSection = dynamic(
  () =>
    import("@/components/ListingPageComponents/FilterSection/FilterSection"),
);


const ListingPage = () => {
  return (
    <Suspense fallback={<Loader />}>
      <ListingPageSuspense />
    </Suspense>
  );
};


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

const OrderByValues: { [key: string]: string } = {
  Latest: "Latest",
  MostlyViewed: "Mostly viewed",
  TopRated: "Top rated",
  PricingLowToHigh: "Pricing low to high",
  PricingHighToLow: "Pricing high to low",
};

const defaultCategory: { [key: string]: string[] } = {
  "/listing": [],
  "/industrial-property": ["Industrial Properties"],
  "/it-parks": ["IT Parks"],
  "/resale-properties": ["Resale Properties"],
};

const ListingPageSuspense = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();



  const orderByRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  useOutsideClick(orderByRef, () => setIsDropdownOpen(false));
  useOutsideClick(categoryRef, () => setIsCategoryDropdownOpen(false));



  const {
    fetchProperties,
    properties,
    reSetting,
    loading,
    isHasMoreData,
    currentPage,
    setCurrentPage,
    totalPages
  } = useUserPropertyContext();
  const { pageLoading, setPageLoading } = UseAppContext();

  const [orderBy, setOrderBy] = useState("Latest");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<{
    [key: string]: string[];
  }>({});
  const [isExpandOpen, setIsExpandOpen] = useState(false);
  const [listData, setListData] = useState<ListValueData[]>([]);
  const [selectedIndividualProperty, setSelectedIndividualProperty] =
    useState<ListValueData>();

  const [openFilterTab, setOpenFilterTab] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState<boolean>(false);
  const [queryPage, setQueryPage] = useState<string>('');
  const [selectedPropertyView, setSelectedPropertyView] = useState<string>('grid');



  const [initialRangeValues, setInitialRangeValues] = useState<{
    [key: string]: number[];
  }>({});

  const [
    initialSelectedCategoryWithFilters,
    setInitialSelectedCategoryWithFilters,
  ] = useState<{ [key: string]: string[] }>({});

  const [defaultFilterDataList, setDefaultFilterDataList] = useState<{
    [key: string]: {
      type: string;
      options: string[] | number[];
    };
  }>({});

  const [ref, inView] = useInView();
  const [currentUrlQuery, setCurrentUrlQuery] = useState<{
    [key: string]: number[] | string[];
  }>({});



  // useEffect(() => {
  //   if (inView && isHasMoreData) {
  //     setCurrentPage(currentPage + 1);
  //   }
  // }, [inView]);

  const processSearchParams = () => {
    const something = Object.fromEntries(searchParams.entries());


    let query: {
      [key: string]: number[] | string[];
    } = {};

    if (Object.keys(something).length !== 0) {
      setInitialRangeValues({});
      setInitialSelectedCategoryWithFilters({});

      for (const key in something) {
        const values = something[key].split(",");
        query[key] = Object.values(DistanceFilters).includes(key)
          ? values.map(Number)
          : values;

        if (Object.values(DistanceFilters).includes(key)) {
          setInitialRangeValues((prev) => ({
            ...prev,
            [key]: values.map(Number),
          }));
        } else {
          setInitialSelectedCategoryWithFilters((prev) => ({
            ...prev,
            [key]: values,
          }));
        }
      }
    }

    query = { ...query, category: defaultCategory[pathname] };
    return query;
  };

  useEffect(() => {
    // Reset and then set up the fetch
    // reSetting();
    const query = processSearchParams();
    // Check if there are any query parameters
    if (Object.keys(query).length > 0) {
      fetchProperties(query, currentPage);
    } else {
      fetchProperties({}, currentPage);
    }

    setCurrentUrlQuery(query);
  }, [searchParams.toString(), currentPage]);


  useEffect(() => {
    if (properties) {
      setListData(properties);
      setPageLoading(false);
    }
  }, [properties]);


  function scrollToTop() {
    window.scrollTo(0, 0)
  }



  const toggleCategory = (category: string) => {
    // setSelectExtraFilters((prev) => ({
    //   ...prev,
    //   [filterSection]: [...(prev[filterSection] || []), category]
    // }));
    setSelectedCategories((prev) => ({
      ...prev,
      Categories: [...(prev.category || []), category],
    }));
  };

  const clearAllCategories = () => {
    setSelectedCategories({});
  };

  const applyCategories = () => {
    setIsCategoryDropdownOpen(false);
  };

  const toggleExpand = () => {
    setIsExpandOpen((prev) => !prev);
  };

  const backToListing = () => {
    setIsExpandOpen(false);
  };

  const selectPropertyToCompare = (id: string) => {
    const fProperty = listData?.find((property) => property._id === id);
    if (fProperty !== undefined) {
      setSelectedIndividualProperty(fProperty);
    }
  };

  const closeSelectedProperty = () => {
    setSelectedIndividualProperty(undefined);
  };

  const handleApplyFilters = (
    textFilters: {
      [key: string]: string[];
    },
    rangeFilters: {
      [key: string]: number[];
    },
  ) => {
    setIsLoaded(false);
    const allFilters = { ...textFilters, ...rangeFilters };

    console.log('textfilters>>>', textFilters)


    const query: { [key: string]: any } = {};

    Object.entries(allFilters).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length > 0) {
        query[key] = value.join(",");
      }
    });


    if (Object.keys(query).length === 0) {
      setInitialRangeValues({});
      setInitialSelectedCategoryWithFilters({});
      router.push(pathname);

    }

    const url = `${pathname}?${new URLSearchParams(query).toString()}`;
    console.log('url>>>>', url)

    router.push(url);
  };

  console.log('initialSelectedCategoryWithFilters', initialSelectedCategoryWithFilters)

  // useEffect(() => {
  //   if (data?.propFilterList) {
  //     setDefaultFilterDataList(data.propFilterList);
  //   }
  //   else {
  //     setDefaultFilterDataList(FiltersSampleData);
  //   }
  // }, [data.propFilterList]);


  function handlePageChange(page: any) {
    setCurrentPage(page)
  }

  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300); // Blur lasts 300ms
    return () => clearTimeout(timer);
  }, [selectedPropertyView]);

  console.log('listing data>>>', listData)

  const [selectedPropertyIndex, setSelectedPropertyIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null); // Ref to the property list

  // Scroll function that will be passed to the map component
  const scrollToProperty = (index: number) => {
    setSelectedPropertyIndex(index);
    if (listRef.current) {
      const target = listRef.current.children[index];
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  };

  return (
    <Suspense fallback={<Loader />}>
      {pageLoading ? (
        <Loader></Loader>
      ) : (
        <div className="w-full relative  ssm:max-w-[568px] md:max-w-[768px] smlg:max-w-[992px] lg:max-w-[1024px] xl:max-w-[1280px] xxl:max-w-[1440px] xxl2:max-w-[1800px] mx-auto px-5 xxl:px-10  ${className} !important">

          <div>
            {openFilterTab && (
              <OverLay onClose={() => setOpenFilterTab(false)}>
                <div
                  className="absolute right-0 top-0 z-1000 h-screen w-[330px] bg-white lg:w-[440px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative h-full">
                    <div className="flex h-[56px] items-center border-b border-basic p-5 text-base font-medium leading-[17.92px]">
                      Filters
                    </div>
                    <FilterSection
                      height={"calc(100vh - 56px)"}
                      handleApplyFilters={handleApplyFilters}
                      initialRangeValues={initialRangeValues}
                      initialSelectedCategoryWithFilters={
                        initialSelectedCategoryWithFilters
                      }
                      type="industrial-park"
                    />
                    <div
                      className="absolute left-[-60px] top-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-cta text-white"
                      style={{
                        boxShadow: "0px 0 30px rgba(2, 45, 66, 0.75)",
                      }}
                      onClick={() => setOpenFilterTab(false)}
                    >
                      <Image
                        src="/close.svg"
                        height={24}
                        width={24}
                        alt="Arrow-left"
                        className="text-white"
                      />
                    </div>
                  </div>
                </div>
              </OverLay>
            )}

            {isExpandOpen ? (
              <ExpandedMap
                onPropertyClick={() => { }}
                backToListing={backToListing}
                propertyList={listData}
              />
            ) : (
              <>
                <div className="flex">
                  {/* Left */}

                  {
                    selectedPropertyView !== 'map' && <div className="hidden bg-white sticky top-[120px] z-50 left-0  h-[calc(100vh-120px)]   w-[320px]   lg:block">

                      <FilterSection
                        height="100%"
                        handleApplyFilters={handleApplyFilters}
                        initialRangeValues={initialRangeValues}
                        initialSelectedCategoryWithFilters={
                          initialSelectedCategoryWithFilters
                        }
                        type="industrial-park"
                      />
                    </div>
                  }

                  {/* Right */}
                  <div className="w-full border-l border-basic relative h-fit ">
                    <div className="flex h-[56px] items-center justify-end border-b border-basic bg-secondary p-5 lg:justify-between lg:p-3">
                      <p className="hidden text-[14px] font-medium leading-[15px] lg:block">
                        Showing {listData?.length} results
                      </p>

                      {/* <div className="flex h-9 items-center gap-4">
                        <div className="relative flex h-14 cursor-pointer items-center justify-center text-[14px] leading-[15.68px] text-light-gray">
                          <span
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-1"
                          >
                            <span>Order by :</span>

                            <div className="flex items-center gap-3">
                              <span className="text-black">
                                {OrderByValues[orderBy]}
                              </span>
                              <Image
                                src="/Arrow-down-simple.svg"
                                alt="Filter"
                                height={16}
                                width={16}
                              />
                            </div>
                          </span>
                          {isDropdownOpen && (
                            <div
                              className="absolute right-0 top-full z-200 w-[180px] rounded-3xl border border-basic bg-white p-4 px-4 text-sm leading-[15.68px]"
                              ref={orderByRef}
                              style={{
                                boxShadow: "0px 0px 30px rgba(0, 0, 0, 0.04)",
                              }}
                            >
                              {Object.keys(OrderByValues).map(
                                (element, index) => (
                                  <label
                                    key={index}
                                    className="flex cursor-pointer items-center p-2 text-black"
                                  >
                                    <input
                                      type="radio"
                                      name="order"
                                      value={element}
                                      checked={orderBy === element}
                                      onChange={() => handleOptionChange(element)}
                                      className="mr-2 accent-black"
                                    />
                                    {OrderByValues[element]}
                                  </label>
                                ),
                              )}
                            </div>
                          )}
                        </div>


                      </div> */}
                    </div>

                    {listData?.length > 0 && (
                      <div className="h-[95%] w-full overflow-y-auto p-0 ssm:p-5">
                        {/* GRID & LIST VIEW */}
                        {(selectedPropertyView === "list" || selectedPropertyView === "grid") && (
                          <div className="relative">
                            {/* Blur Overlay Only on Switch */}
                            <AnimatePresence>
                              {isSwitching && (
                                <motion.div
                                  key={selectedPropertyView} // Triggers animation when switching
                                  className={`${isSwitching ? 'blur-lg' : 'backdrop-blur-lg blur-lg'} absolute inset-0 bg-white/30  z-50`}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.3, ease: "easeInOut" }}
                                />
                              )}
                            </AnimatePresence>

                            {/* Property List */}
                            <div
                              className={`relative z-20 transition-all duration-300 ease-in-out  ${selectedPropertyView === "grid"
                                ? "grid grid-cols-1 ssm:grid-cols-2 smlg:grid-cols-3  gap-3 smlg:gap-5 py-3  lg:h-auto lg:grid-cols-2 lg:p-2  xl:grid-cols-3 3xl:grid-cols-4 5xl:grid-cols-5"
                                : "grid  grid-cols-1 md:grid-cols-2 smlg:grid-cols-1 gap-5 pt-3 p-5 lg:p-2"
                                }`}
                            >
                              {loading
                                ? [1, 1, 1, 1, 1, 1].map((_, index) => <PropertyCardSkeleton key={index} />)
                                : listData?.map((data, index) =>
                                  selectedPropertyView === "list" ? (
                                    <ListViewPropertyCard
                                      key={index}
                                      propertyDetail={data}
                                      setBookAVisitModalVisibility={setBookAVisitModalVisibility}
                                      setQueryPage={setQueryPage}
                                      link={`/property/${data?.slug}`}
                                    />
                                  ) : (
                                    <CardComp
                                      key={index}
                                      setBookAVisitModalVisibility={setBookAVisitModalVisibility}
                                      setQueryPage={setQueryPage}
                                      propertyData={data}
                                    />
                                  )
                                )}
                            </div>
                          </div>
                        )}

                        {/* MAP VIEW */}
                        {
                          selectedPropertyView === 'map' && <div className="flex items-start justify-start h-fit xl:h-[86vh] overflow-y-auto w-full">
                            <div className="sticky top-[10px]  flex-[70%] ">
                              <ExpandedMap onPropertyClick={scrollToProperty} backToListing={() => { }} propertyList={listData} />
                            </div>
                            <div className="xl:block hidden">

                              <div ref={listRef} className="grid  grid-cols-1 md:grid-cols-2 smlg:grid-cols-1 gap-3 pt-3 smlg:p-5 lg:p-2 ">
                                {
                                  listData?.map((data, index) => (
                                    <ListViewPropertyCard
                                      key={index}
                                      propertyDetail={data}
                                      setBookAVisitModalVisibility={setBookAVisitModalVisibility}
                                      setQueryPage={setQueryPage}
                                      selectedView={'map'}
                                      link={`/property/${data?.slug}`}
                                      isSelected={index === selectedPropertyIndex}  // Highlight selected property
                                    />
                                  ))
                                }
                              </div>
                            </div>

                          </div>
                        }


                        {/* PAGINATION */}
                        {
                          (selectedPropertyView === 'list' || selectedPropertyView === 'grid') && <div className="grid place-content-center mt-4 pb-24">
                            <PaginationComp totalPages={totalPages} currentPage={currentPage} onPageChange={handlePageChange} />
                          </div>
                        }
                      </div>
                    )}

                    <div className="fixed bottom-[40px] left-1/2 -translate-x-1/2 z-999">

                      <ViewToggleComp setSelectedPropertyView={setSelectedPropertyView} selectedPropertyView={selectedPropertyView} />

                    </div>
                  </div>

                  <div
                    className="fixed right-5 top-1/2 z-300 flex h-12 w-12 items-center justify-center rounded-full bg-cta-darker text-white lg:hidden"
                    style={{
                      boxShadow: "0px 0 30px rgba(2, 45, 66, 0.7)",
                    }}
                    onClick={() => setOpenFilterTab(true)}
                  >
                    <Image
                      src="/FilterIcon.svg"
                      height={24}
                      width={24}
                      alt="Arrow-left"
                      className="text-white"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL CONFIG */}
      <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} page={queryPage} />
    </Suspense>
  );
};

// PROPERTY CARD COMPONENT
const CardComp = ({ propertyData = {}, setBookAVisitModalVisibility = () => { },
  setQueryPage = () => { } }: any) => {
  const {
    addToCompareListData,
    isInCompareList,
    removeFromCompareListData,
    setIndividualProperty,

  } = UseAppContext();



  const handleRemovalFromCompareList = () => {
    removeFromCompareListData(propertyData?._id);
    toast.success("Property removed from compare list");
  };

  const handleAddToCompareList = () => {
    addToCompareListData(propertyData);
    toast.success("Property added to compare list");
  };

  return (
    <div className="w-full  bg-primary-50 rounded-xl  overflow-hidden border border-gray-200 cursor-pointer duration-300 hover:shadow-[0px_0px_20px_rgba(0,0,0,0.5)] p-2">
      <Link href={`/property/${propertyData?.slug}`}>
        {/* Image Section */}
        <div className="relative">
          <img
            src={propertyData?.images[0]} // Replace with a real image URL
            alt="Apartment"
            className="w-full h-[180px] object-cover rounded-xl"
          />

        </div>

        {/* Content Section */}
        <div className="pt-3 pl-2">
          <h3 className="text-[14px] font-bold  font-banana capitalize text-gray-800 leading-none">
            {propertyData?.title}
          </h3>


          <p className="text-[12px] text-gray-500 leading-none mt-1">
            {propertyData?.address}
          </p>
          {/* <p className="text-sm text-gray-500 mt-1 capitalize">property name</p>
              <p className="text-sm text-gray-500 mt-1 capitalize">park name</p> */}
          <div className="mt-2 flex items-center gap-2 text-[12px] text-gray-600 leading-none">
            {
              propertyData?.parkType?.slice(0, 4).join(", ").split(" Park").join("")
            }
          </div>
        </div>
      </Link>
      <div
        className="flex justify-between items-center gap-3 mt-4 "
        onClick={(e) => e.stopPropagation()}
      >
        {isInCompareList(propertyData._id) ? (
          <button
            className="flex flex-1  items-center justify-center gap-3 rounded-70  border border-cta  py-2  "
            onClick={() => handleRemovalFromCompareList()}
          >
            <FaMinus className="text-[16px]" />
            <p className="text-[12px]">Remove</p>
          </button>
        ) : (
          <button
            className="flex flex-1 items-center justify-center gap-3 rounded-70  border border-cta/50 text-primary_color py-2  "
            onClick={() => handleAddToCompareList()}
          >
            <IoMdAdd className="text-[16px]" />
            <p className="text-[12px]">Compare</p>
          </button>
        )}
        <a
          onClick={() => { setBookAVisitModalVisibility(true), setQueryPage(propertyData.slug) }}
          className="flex flex-1 items-center justify-center gap-3 rounded-70  py-2 border-cta bg-cta text-white "
        // href={`tel:${data?.contactPhone}`}
        >
          <FiPhoneCall className="text-[16px]" />
          <p className="text-[12px]">Book a visit</p>
        </a>
      </div>
    </div>
  );
};


//PROPERTY CARD SKELETON LOADING
const PropertyCardSkeleton = () => {
  return (
    <div className="w-full  bg-primary-50 rounded-xl  overflow-hidden border border-gray-200 cursor-pointer duration-300 hover:shadow-[0px_0px_20px_rgba(0,0,0,0.5)] p-2">
      {/* Image Section */}
      <div className="relative">

        <div className='w-full h-[180px] bg-gray-300 animate-pulse rounded-xl  '>

        </div>

      </div>

      {/* Content Section */}
      <div className="pt-3">
        <h3 className="text-[14px] font-bold  bg-gray-300 animate-pulse  h-[20px] font-banana capitalize text-gray-800 leading-none">

        </h3>


        <p className="text-[12px] bg-gray-300 animate-pulse  h-[10px] leading-none mt-1">

        </p>
        {/* <p className="text-sm text-gray-500 mt-1 capitalize">property name</p>
          <p className="text-sm text-gray-500 mt-1 capitalize">park name</p> */}

        <p className="mt-5 text-[12px] h-[10px]  bg-gray-300 animate-pulse  px-2 py-4 rounded-b-xl ">

        </p>
      </div>
    </div>
  );
};



// <Suspense fallback={<Loader />}>
// {!isLoaded || pageLoading ? (
//   <Loader></Loader>
// ) : (
//   <div>
//     {openFilterTab && (
//       <OverLay onClose={() => setOpenFilterTab(false)}>
//         <div
//           className="absolute right-0 top-0 z-1000 h-screen w-[330px] bg-white lg:w-[440px]"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <div className="relative h-full">
//             <div className="flex h-[56px] items-center border-b border-basic p-5 text-base font-medium leading-[17.92px]">
//               Filters
//             </div>
//             <FilterSection
//               height={"calc(100vh - 56px)"}
//               handleApplyFilters={handleApplyFilters}
//               initialRangeValues={initialRangeValues}
//               initialSelectedCategoryWithFilters={
//                 initialSelectedCategoryWithFilters
//               }
//               type="industrial-park"
//             />
//             <div
//               className="absolute left-[-60px] top-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-cta text-white"
//               style={{
//                 boxShadow: "0px 0 30px rgba(2, 45, 66, 0.75)",
//               }}
//               onClick={() => setOpenFilterTab(false)}
//             >
//               <Image
//                 src="/close.svg"
//                 height={24}
//                 width={24}
//                 alt="Arrow-left"
//                 className="text-white"
//               />
//             </div>
//           </div>
//         </div>
//       </OverLay>
//     )}

//     {isExpandOpen ? (
//       <ExpandedMap
//         backToListing={backToListing}
//         propertyList={listData}
//       />
//     ) : (
//       <>
//         <div className="flex">
//           {/* Left */}
//           <div className="hidden fixed z-50 left-0 h-screen   w-[320px] bg-white  lg:block">

//             <FilterSection
//               height="86vh"
//               handleApplyFilters={handleApplyFilters}
//               initialRangeValues={initialRangeValues}
//               initialSelectedCategoryWithFilters={
//                 initialSelectedCategoryWithFilters
//               }
//               type="industrial-park"
//             />
//           </div>

//           {/* Right */}
//           <div className="w-full border-l border-basic ml-0 relative   lg:ml-[320px] ">
//             <div className="flex h-[56px] items-center justify-end border-b border-basic bg-secondary p-5 lg:justify-between lg:p-3">
//               <p className="hidden text-[14px] font-medium leading-[15px] lg:block">
//                 Showing {listData?.length} results
//               </p>

//               <div className="flex h-9 items-center gap-4">
//                 <div className="relative flex h-14 cursor-pointer items-center justify-center text-[14px] leading-[15.68px] text-light-gray">
//                   <span
//                     onClick={() => setIsDropdownOpen(!isDropdownOpen)}
//                     className="flex items-center gap-1"
//                   >
//                     <span>Order by :</span>

//                     <div className="flex items-center gap-3">
//                       <span className="text-black">
//                         {OrderByValues[orderBy]}
//                       </span>
//                       <Image
//                         src="/Arrow-down-simple.svg"
//                         alt="Filter"
//                         height={16}
//                         width={16}
//                       />
//                     </div>
//                   </span>
//                   {isDropdownOpen && (
//                     <div
//                       className="absolute right-0 top-full z-200 w-[180px] rounded-3xl border border-basic bg-white p-4 px-4 text-sm leading-[15.68px]"
//                       ref={orderByRef}
//                       style={{
//                         boxShadow: "0px 0px 30px rgba(0, 0, 0, 0.04)",
//                       }}
//                     >
//                       {Object.keys(OrderByValues).map(
//                         (element, index) => (
//                           <label
//                             key={index}
//                             className="flex cursor-pointer items-center p-2 text-black"
//                           >
//                             <input
//                               type="radio"
//                               name="order"
//                               value={element}
//                               checked={orderBy === element}
//                               onChange={() => handleOptionChange(element)}
//                               className="mr-2 accent-black"
//                             />
//                             {OrderByValues[element]}
//                           </label>
//                         ),
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 {/* <div className="relative flex h-[56px] cursor-pointer items-center text-[14px]">
//                   <div
//                     onClick={() =>
//                       setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
//                     }
//                     className="flex items-center gap-4"
//                   >
//                     <div>All categories</div>
//                     <Image
//                       src="/Arrow-down-simple.svg"
//                       alt="Filter"
//                       height={16}
//                       width={16}
//                     />
//                   </div>
//                   {isCategoryDropdownOpen && (
//                     <div ref={categoryRef}>
//                       <SelectingFilters
//                         heading="Categories"
//                         id="categories"
//                         width="420px"
//                         options={categories}
//                         selectedItems={selectedCategories}
//                         selectItem={toggleCategory}
//                         clearAll={clearAllCategories}
//                         applyFilter={applyCategories}
//                         onClose={() => setIsCategoryDropdownOpen(false)}
//                       />
//                     </div>
//                   )}
//                 </div> */}

//                 {/* <button
//                   className="hidden h-[36px] w-[143px] items-center justify-center gap-3 rounded-70 border border-basic px-3 py-1 text-[14px] font-normal leading-[15px] text-[#074A6A] lg:flex"
//                   onClick={toggleExpand}
//                 >
//                   Expand Map
//                   <BsArrowsAngleExpand />
//                 </button> */}
//               </div>
//             </div>

//             {listData?.length > 0 && (
//               <div className="h-full w-full overflow-y-auto">
//                 {/* GRID & LIST VIEW */}
//                 {(selectedPropertyView === "list" || selectedPropertyView === "grid") && (
//                   <div className="relative">
//                     {/* Blur Overlay Only on Switch */}
//                     <AnimatePresence>
//                       {isSwitching && (
//                         <motion.div
//                           key={selectedPropertyView} // Triggers animation when switching
//                           className={`${isSwitching ? 'blur-lg' : 'backdrop-blur-lg blur-lg'} absolute inset-0 bg-white/30  z-50`}
//                           initial={{ opacity: 0 }}
//                           animate={{ opacity: 1 }}
//                           exit={{ opacity: 0 }}
//                           transition={{ duration: 0.3, ease: "easeInOut" }}
//                         />
//                       )}
//                     </AnimatePresence>

//                     {/* Property List */}
//                     <div
//                       className={`relative z-20 transition-all duration-300 ease-in-out ${selectedPropertyView === "grid"
//                         ? "grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 lg:h-auto lg:grid-cols-2 lg:p-2 xl:grid-cols-3 3xl:grid-cols-4 5xl:grid-cols-5"
//                         : "flex flex-col gap-3 p-5 lg:p-2"
//                         }`}
//                     >
//                       {loading
//                         ? [1, 1, 1, 1, 1, 1].map((_, index) => <PropertyCardSkeleton key={index} />)
//                         : listData?.map((data, index) =>
//                           selectedPropertyView === "list" ? (
//                             <ListViewPropertyCard
//                               key={index}
//                               propertyDetail={data}
//                               setBookAVisitModalVisibility={setBookAVisitModalVisibility}
//                               setQueryPage={setQueryPage}
//                             />
//                           ) : (
//                             <CardComp
//                               key={index}
//                               setBookAVisitModalVisibility={setBookAVisitModalVisibility}
//                               setQueryPage={setQueryPage}
//                               propertyData={data}
//                             />
//                           )
//                         )}
//                     </div>
//                   </div>
//                 )}

//                 {/* MAP VIEW */}
//                 <div className={`${selectedPropertyView === "map" ? "block" : "hidden"}`}>
//                   <ExpandedMap backToListing={() => { }} propertyList={listData} />
//                 </div>

//                 {/* PAGINATION */}
//                 {
//                   (selectedPropertyView === 'list' || selectedPropertyView === 'grid') && <div className="grid place-content-center mt-4">
//                     <PaginationComp totalPages={totalPages} currentPage={currentPage} onPageChange={handlePageChange} />
//                   </div>
//                 }
//               </div>
//             )}

//             <div className="fixed bottom-[40px] left-1/2 -translate-x-1/2 z-999">
//               <ViewToggleComp setSelectedPropertyView={setSelectedPropertyView} selectedPropertyView={selectedPropertyView} />
//             </div>
//           </div>

//           <div
//             className="fixed right-5 top-1/2 z-300 flex h-12 w-12 items-center justify-center rounded-full bg-cta-darker text-white lg:hidden"
//             style={{
//               boxShadow: "0px 0 30px rgba(2, 45, 66, 0.7)",
//             }}
//             onClick={() => setOpenFilterTab(true)}
//           >
//             <Image
//               src="/FilterIcon.svg"
//               height={24}
//               width={24}
//               alt="Arrow-left"
//               className="text-white"
//             />
//           </div>
//         </div>
//       </>
//     )}
//   </div>
// )}

// {/* MODAL CONFIG */}
// <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} modalName="Book a visit" visibility={bookAVisitModalVisibility} page={queryPage} />
// </Suspense>




export default ListingPage;
