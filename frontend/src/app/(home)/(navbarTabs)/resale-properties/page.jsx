"use client"
import { useEffect, Suspense, useState } from "react"
import dynamic from "next/dynamic"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import FilterSection from "@/components/ListingPageComponents/FilterSection/FilterSection"
import Link from "next/link"
// const ListingPage = dynamic(() => import('../../listing/page'));
const Loader = dynamic(() => import("@/components/atoms/Loader"))
import { useUserResellPropertyContext } from "@/context/userResellPropertyContext"
import { UseAppContext } from "@/context"
import { useInView } from "react-intersection-observer"
import PaginationComp from "@/components/atoms/PaginationComp"
import ExpandedMap from "@/components/ListingPageComponents/ExpandedMap/ExpandedMap"
import ListViewPropertyCard from "@/components/atoms/ListViewPropertyCard"
import { AnimatePresence, motion } from "framer-motion"
import ViewToggleComp from "@/components/atoms/ViewToggleComp"

const ResalePropertiesPage = () => {
  return (
    <Suspense fallback={<Loader />}>
      <ResalePropertiesPageContent />
    </Suspense>
  )
}

// Rename the current ResalePropertiesPageSuspense to ResalePropertiesPageContent
const ResalePropertiesPageContent = () => {
  //CONTEXT CONFIG
  const { fetchResellProperties, resellProperties, reSetting, loading, isHasMoreData, currentPage, setCurrentPage } =
    useUserResellPropertyContext()
  const { pageLoading, setPageLoading } = UseAppContext()
  const [initialSelectedCategoryWithFilters, setInitialSelectedCategoryWithFilters] = useState({})

  //HOOKS CONFIG
  const [ inView] = useInView()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [currentUrlQuery, setCurrentUrlQuery] = useState({})
  const [isSwitching, setIsSwitching] = useState(false)
  const [selectedPropertyView, setSelectedPropertyView] = useState("grid")

  const processSearchParams = () => {
    const something = Object.fromEntries(searchParams.entries())

    let query = {}

    if (Object.keys(something).length !== 0) {
      // setInitialRangeValues({});
      setInitialSelectedCategoryWithFilters({})

      for (const key in something) {
        const values = something[key].split(",")
        query[key] = values

        setInitialSelectedCategoryWithFilters((prev) => ({
          ...prev,
          [key]: values,
        }))
      }
    }

    query = { ...query }
    return query
  }

  useEffect(() => {
    // Reset and then set up the fetch
    reSetting()
    const query = processSearchParams()
    setCurrentUrlQuery(query)
  }, [searchParams])

  useEffect(() => {
    if (currentPage > 1 && currentUrlQuery) {
      fetchResellProperties(currentUrlQuery, currentPage)
    }
    scrollToTop()
  }, [currentPage]) // Trigger pagination when currentPage changes

  // useEffect(() => {
  //     console.log(currentUrlQuery)
  //     if (currentUrlQuery && Object.keys(currentUrlQuery).length > 0) {
  //         fetchResellProperties(currentUrlQuery);
  //         setPageLoading(false);
  //     }
  // }, [currentUrlQuery]); // Fetch properties after query is set

  //USEEFFECT HOOK'S
  useEffect(() => {
    setPageLoading(false)
    fetchResellProperties()
  }, [pageLoading])

  useEffect(() => {
    if (inView && isHasMoreData) {
      setCurrentPage(currentPage + 1)
    }
  }, [inView])

  const handleApplyFilters = (textFilters, rangeFilters) => {
    // setIsLoaded(false);
    const allFilters = { ...textFilters, ...rangeFilters }

    const query = {}


    Object.entries(allFilters).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length > 0) {
        query[key] = value.join(",")
      }
    })

    const url = `${pathname}?${new URLSearchParams(query).toString()}`

    router.push(url)
  }


  useEffect(() => {
    scrollToTop()
  }, [selectedPropertyView])

  function scrollToTop() {
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    setIsSwitching(true)
    const timer = setTimeout(() => setIsSwitching(false), 300) // Blur lasts 300ms
    return () => clearTimeout(timer)
  }, [selectedPropertyView])

  return pageLoading ? (
    <Loader />
  ) : (
    <div className="w-full relative  ssm:max-w-[568px] md:max-w-[768px] smlg:max-w-[992px] lg:max-w-[1024px] xl:max-w-[1280px] xxl:max-w-[1440px] xxl2:max-w-[1800px] mx-auto px-5 xxl:px-10  ${className} !important">
      <div className="flex items-start ">
        {/*FILTER SECTION */}

        {selectedPropertyView !== "map" && (
    <div className="hidden lg:block sticky bg-white top-[120px] h-[calc(100vh-120px)]  z-50 w-[320px] ">
            {/* <div className="flex w-full items-center gap-3">
              </div> */}
            <FilterSection
              height="100%"
              handleApplyFilters={handleApplyFilters}
              initialRangeValues={{}}
              initialSelectedCategoryWithFilters={initialSelectedCategoryWithFilters}
              type="resale"
            />
          </div>
        )}

        {/*RESELL PROPERTY CARD SECTION */}
        <div className="w-full">

        <div style={{ scrollbarWidth: "none" }} className=" w-full    min-h-screen  bg-gray-50  px-0">
          <div className="flex h-[56px] items-center justify-end border-b border-basic bg-secondary p-5 lg:justify-between lg:p-3">
            <p className="hidden text-[14px] font-medium leading-[15px] lg:block">
              Showing {resellProperties?.length} results
            </p>

            <div className="flex h-9 items-center gap-4">
              {/* <div className="relative flex h-14 cursor-pointer items-center justify-center text-[14px] leading-[15.68px] text-light-gray">
                <span onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex items-center gap-1">
                  <span>Order by :</span>

                  <div className="flex items-center gap-3">
                    <span className="text-black">{OrderByValues[orderBy]}</span>
                    <Image src="/Arrow-down-simple.svg" alt="Filter" height={16} width={16} />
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
                    {Object.keys(OrderByValues).map((element, index) => (
                      <label key={index} className="flex cursor-pointer items-center p-2 text-black">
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
                    ))}
                  </div>
                )}
              </div> */}

              {/* <div className="relative flex h-[56px] cursor-pointer items-center text-[14px]">
                        <div
                          onClick={() =>
                            setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
                          }
                          className="flex items-center gap-4"
                        >
                          <div>All categories</div>
                          <Image
                            src="/Arrow-down-simple.svg"
                            alt="Filter"
                            height={16}
                            width={16}
                          />
                        </div>
                        {isCategoryDropdownOpen && (
                          <div ref={categoryRef}>
                            <SelectingFilters
                              heading="Categories"
                              id="categories"
                              width="420px"
                              options={categories}
                              selectedItems={selectedCategories}
                              selectItem={toggleCategory}
                              clearAll={clearAllCategories}
                              applyFilter={applyCategories}
                              onClose={() => setIsCategoryDropdownOpen(false)}
                            />
                          </div>
                        )}
                      </div> */}

              {/* <button
                        className="hidden h-[36px] w-[143px] items-center justify-center gap-3 rounded-70 border border-basic px-3 py-1 text-[14px] font-normal leading-[15px] text-[#074A6A] lg:flex"
                        onClick={toggleExpand}
                      >
                        Expand Map
                        <BsArrowsAngleExpand />
                      </button> */}
            </div>
          </div>
          {resellProperties?.length > 0 && (
            <div className="h-[96%] w-full overflow-y-auto p-0 ssm:p-5">
              {/* GRID & LIST VIEW */}
              {(selectedPropertyView === "list" || selectedPropertyView === "grid") && (
                <div className="relative">
                  {/* Blur Overlay Only on Switch */}
                  <AnimatePresence>
                    {isSwitching && (
                      <motion.div
                        key={selectedPropertyView} // Triggers animation when switching
                        className={`${isSwitching ? "blur-lg" : "backdrop-blur-lg blur-lg"} absolute inset-0 bg-white/30  z-50`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Property List */}
                  <div
                    className={`relative z-20 transition-all duration-300 ease-in-out ${
                      selectedPropertyView === "grid"
                        ? "grid grid-cols-1 ssm:grid-cols-2 smlg:grid-cols-3 gap-3 smlg:gap-5 py-3 smlg:p-5 lg:h-auto lg:grid-cols-2 lg:p-2  xl:grid-cols-3 3xl:grid-cols-4 5xl:grid-cols-5"
                        : "grid  grid-cols-1 md:grid-cols-2 smlg:grid-cols-1 gap-5 pt-3 smlg:p-5 lg:p-2"
                    }`}
                  >
                    {loading
                      ? [1, 1, 1, 1, 1, 1].map((_, index) => <PropertyCardSkeleton key={index} />)
                      : resellProperties?.map((data, index) =>
                          selectedPropertyView === "list" ? (
                            <ListViewPropertyCard
                              key={index}
                              propertyDetail={data}
                              isResellProperty={true}
                              link={`/resale-properties/${data?.slug}`}
                            />
                          ) : (
                            <CardComp key={index} propertyData={data} />
                          ),
                        )}
                  </div>
                </div>
              )}

            
              {/* MAP VIEW */}
              {selectedPropertyView === "map" && (
                <div className="flex items-start justify-start h-fit xl:h-[78vh] overflow-y-auto w-full">
                  <div className="sticky top-[10px]  flex-[70%] ">
                    <ExpandedMap backToListing={() => {}} propertyList={resellProperties} />
                  </div>
                  <div className="xl:block hidden">
                    <div className="grid  grid-cols-1 md:grid-cols-2 smlg:grid-cols-1 gap-5 pt-3 smlg:p-5 lg:p-2 ">
                      {resellProperties?.map((data, index) => (
                        <ListViewPropertyCard
                          key={index}
                          propertyDetail={data}
                          selectedView={"map"}
                          link={`/resale-properties/${data?.slug}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PAGINATION */}
              {(selectedPropertyView === "list" || selectedPropertyView === "grid") && (
                <div className="grid place-content-center mt-4 pb-24">
                  <PaginationComp totalPages={1} currentPage={currentPage} onPageChange={() => {}} />
                </div>
              )}
            </div>
          )}
          <div className="fixed bottom-[40px] left-1/2 -translate-x-1/2 z-999">
            <ViewToggleComp
              setSelectedPropertyView={setSelectedPropertyView}
              selectedPropertyView={selectedPropertyView}
            />
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}

// PROPERTY CARD COMPONENT
const CardComp = ({ propertyData = {} }) => {
  return (
    <Link
      href={`/resale-properties/${propertyData?.slug}`}
      className="w-full  bg-primary-50 rounded-xl  overflow-hidden border border-gray-200 cursor-pointer duration-300 hover:shadow-[0px_0px_20px_rgba(0,0,0,0.5)] p-2"
    >
      {/* Image Section */}
      <div className="relative">
        <img
          src={propertyData?.images[0] || "/placeholder.svg"} // Replace with a real image URL
          alt="Apartment"
          className="w-full h-[180px] object-cover rounded-xl"
        />
      </div>

      {/* Content Section */}
      <div className="pt-3">
        <h3 className="text-[14px] font-bold  font-banana capitalize text-gray-800 leading-none">
          {propertyData?.title}
        </h3>

        <p className="text-[12px] text-gray-500 leading-none mt-1">{propertyData?.address}</p>
        <div className="mt-2">
          <p className="text-[14px] font-bold text-indigo-700 leading-none">₹{propertyData?.price}</p>
          <p className="text-[12px] font-bold leading-none mt-1 ">
            ₹{propertyData?.plotArea}/{propertyData?.plotAreaUnit}
          </p>
        </div>
        <p className="mt-2 text-[12px] text-gray-800 bg-primary-100 px-2 py-1 rounded-b-xl ">
          Posted on date 17 Nov 2023
        </p>
      </div>
    </Link>
  )
}

//PROPERTY CARD SKELETON LOADING
const PropertyCardSkeleton = () => {
  return (
    <div className="w-full  bg-primary-50 rounded-xl  overflow-hidden border border-gray-200 cursor-pointer duration-300 hover:shadow-[0px_0px_20px_rgba(0,0,0,0.5)] p-2">
      {/* Image Section */}
      <div className="relative">
        <div className="w-full h-[180px] bg-gray-300 animate-pulse rounded-xl  "></div>
      </div>

      {/* Content Section */}
      <div className="pt-3">
        <h3 className="text-[14px] font-bold  bg-gray-300 animate-pulse  h-[20px] font-banana capitalize text-gray-800 leading-none"></h3>

        <p className="text-[12px] bg-gray-300 animate-pulse  h-[10px] leading-none mt-1"></p>
        <p className="mt-5 text-[12px] h-[10px]  bg-gray-300 animate-pulse  px-2 py-4 rounded-b-xl "></p>
      </div>
    </div>
  )
}

export default ResalePropertiesPage

