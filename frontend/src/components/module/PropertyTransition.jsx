import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ListViewPropertyCard from "../atoms/ListViewPropertyCard";
import ExpandedMap from "../ListingPageComponents/ExpandedMap/ExpandedMap";
import PaginationComp from "../atoms/PaginationComp";

const PropertyTransition = ({ loading, listData, selectedPropertyView, setBookAVisitModalVisibility, setQueryPage }) => {
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300); // Blur lasts 300ms
    return () => clearTimeout(timer);
  }, [selectedPropertyView]);

  return (
    <div className="h-full w-full overflow-y-auto">
      {/* GRID & LIST VIEW */}
      {(selectedPropertyView === "list" || selectedPropertyView === "grid") && (
        <div className="relative">
          {/* Blur Overlay Only on Switch */}
          <AnimatePresence>
            {isSwitching && (
              <motion.div
                key={selectedPropertyView} // Triggers animation when switching
                className="absolute inset-0 bg-white/30 backdrop-blur-md z-50"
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
                ? "grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 lg:h-auto lg:grid-cols-2 lg:p-2 xl:grid-cols-3 3xl:grid-cols-4 5xl:grid-cols-5"
                : "flex flex-col gap-5 space-y-5 p-5 lg:p-2"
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
      <div className={`${selectedPropertyView === "map" ? "block" : "hidden"}`}>
        <ExpandedMap backToListing={() => {}} propertyList={listData} />
      </div>

      {/* PAGINATION */}
      <div className="grid place-content-center mt-4">
        <PaginationComp totalPages={totalPages} currentPage={currentPage} onPageChange={handlePageChange} />
      </div>
    </div>
  );
};



// PROPERTY CARD COMPONENT
const CardComp = ({ propertyData = {}, setBookAVisitModalVisibility = () => { },
  setQueryPage = () => { } }) => {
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
        <div className="pt-3">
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
        className="flex items-center gap-3 mt-2 "
        onClick={(e) => e.stopPropagation()}
      >
        {isInCompareList(propertyData._id) ? (
          <button
            className="flex flex-1  items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
            onClick={() => handleRemovalFromCompareList()}
          >
            <FaMinus className="text-[16px]" />
            <p className="text-[12px]">Remove</p>
          </button>
        ) : (
          <button
            className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
            onClick={() => handleAddToCompareList()}
          >
            <IoMdAdd className="text-[16px]" />
            <p className="text-[12px]">Compare</p>
          </button>
        )}
        <a
          onClick={() => { setBookAVisitModalVisibility(true), setQueryPage(propertyData.slug) }}
          className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta py-2"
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




export default PropertyTransition
