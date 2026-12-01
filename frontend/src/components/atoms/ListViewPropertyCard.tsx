import { UseAppContext } from '@/context'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { FaHeart, FaMinus } from "react-icons/fa"
import { FiPhoneCall } from 'react-icons/fi'
import { IoMdAdd } from 'react-icons/io'

const ListViewPropertyCard = ({ propertyDetail = {}, setBookAVisitModalVisibility = () => { }, setQueryPage = () => { }, isResellProperty = false, selectedView = '', onClick = () => { }, link = '', isSelected = false }: any) => {
  const router = useRouter()
  const {
    addToCompareListData,
    isInCompareList,
    removeFromCompareListData,
    setIndividualProperty,
  } = UseAppContext();

  const handleRemovalFromCompareList = () => {
    removeFromCompareListData(propertyDetail?._id);
    toast.success("Property removed from compare list");
  };

  const handleAddToCompareList = () => {
    addToCompareListData(propertyDetail);
    toast.success("Property added to compare list");
  };

  function handleNavigate() {
    router.push(link)
  }



  return (
    <div className={`bg-primary-50/80 rounded-xl p-2  w-full ${isSelected && 'shadow-[0px_0px_12px_rgba(0,0,255,0.4)]'} hover:shadow-[0px_0px_12px_rgba(0,0,0,0.4)] duration-200 `}>
      <div className="flex  ">
        {/* Image Section */}
        <div onClick={handleNavigate} className="relative w-[100px] cursor-pointer smlg:w-[240px] h-[80px] smlg:h-28 bg-gray-200 rounded-lg flex items-center justify-center">
          <img
            src={propertyDetail?.images[0]}
            alt="Apartment"
            className="w-full h-full object-cover rounded-lg"
          />
          {/* <span className="absolute bottom-0 right-0 bg-cta-darker/60 text-white text-[10px] px-2 py-1 rounded-full">
            Ready to Move
          </span> */}
        </div>
        <div className='flex-1 flex justify-between flex-col pl-2'>

          <div className='flex justify-between  flex-1'>
            {/* Content Section */}
            <div className="flex-1 ">
              <h2 onClick={handleNavigate} className="text-[14px] smlg:text-lg font-bold text-primary_color">
                {propertyDetail?.title}
              </h2>
              <p className="text-[12px] text-gray-500 leading-none mt-1">
                {propertyDetail?.address}
              </p>
              <div className="mt-2 flex items-center gap-2 text-[12px] text-gray-600 leading-none">
                {
                  propertyDetail?.parkType?.slice(0, 4).join(", ").split(" Park").join("")
                }
              </div>
              <div className="mt-2 flex items-center gap-2 text-[12px] text-gray-600 leading-none">
                {
                  propertyDetail?.amenities?.map((item: any, index: number) => <div>
                    {item?.name}{" "},
                  </div>)
                }
              </div>

              {/* {
                (!isResellProperty && selectedView !== 'map') && <div className='smlg:block hidden'>
                  <div
                    className="flex items-center gap-3 mt-3 max-w-[400px] "
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isInCompareList(propertyDetail?._id) ? (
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
                      onClick={() => { setBookAVisitModalVisibility(true), setQueryPage(propertyDetail?.slug) }}
                      className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta py-2 cursor-pointer"
                    // href={`tel:${data?.contactPhone}`}
                    >
                      <FiPhoneCall className="text-[16px]" />
                      <p className="text-[12px] ">Book a visit</p>
                    </a>
                  </div>
                </div>
              } */}
            </div>


            {
              (!isResellProperty && selectedView !== 'map') && <div className='smlg:block hidden'>
                <div
                  className="flex flex-col items-center gap-3 mt-3 max-w-[400px] "
                  onClick={(e) => e.stopPropagation()}
                >
                  {isInCompareList(propertyDetail?._id) ? (
                    <button
                      className="flex flex-1 px-6  items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
                      onClick={() => handleRemovalFromCompareList()}
                    >
                      <FaMinus className="text-[16px]" />
                      <p className="text-[12px] text-nowrap">Remove</p>
                    </button>
                  ) : (
                    <button
                      className="flex px-6 flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
                      onClick={() => handleAddToCompareList()}
                    >
                      <IoMdAdd className="text-[16px]" />
                      <p className="text-[12px] text-nowrap">Compare</p>
                    </button>
                  )}
                  <a
                    onClick={() => { setBookAVisitModalVisibility(true), setQueryPage(propertyDetail?.slug) }}
                    className="flex px-5 flex-1 items-center justify-center gap-3 rounded-70 border border-cta py-2 cursor-pointer"
                  // href={`tel:${data?.contactPhone}`}
                  >
                    <FiPhoneCall className="text-[16px]" />
                    <p className="text-[12px] text-nowrap ">Book a visit</p>
                  </a>
                </div>
              </div>
            }

            {/* Price Section */}
            {
              isResellProperty && <>
                <div className="mt-2">
                  <p className="text-[16px] font-bold text-indigo-700 leading-none">₹{propertyDetail?.price}</p>
                  <p className="text-[12px] font-bold leading-none mt-1 ">₹{propertyDetail?.plotArea}/{propertyDetail?.plotAreaUnit}</p>
                </div>

              </>
            }
          </div>

          {
            isResellProperty && <p className="mt-2 text-[12px] text-gray-800 bg-primary-100 px-2 py-1 rounded-b-xl ">
              Posted on date 17 Nov 2023
            </p>
          }

        </div>


      </div>
      {
        !isResellProperty && <div
          className="flex items-center gap-3 mt-3 max-w-[400px] smlg:hidden  "
          onClick={(e) => e.stopPropagation()}
        >
          {isInCompareList(propertyDetail?._id) ? (
            <button
              className="flex flex-1  items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
              onClick={() => handleRemovalFromCompareList()}
            >
              <FaMinus className="text-[16px]" />
              <p className="text-[12px]">Remove</p>
            </button>
          ) : (
            <button
              className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-[5px] smlg:py-2 text-secondary"
              onClick={() => handleAddToCompareList()}
            >
              <IoMdAdd className="text-[16px]" />
              <p className="text-[12px]">Compare</p>
            </button>
          )}
          <a
            onClick={() => { setBookAVisitModalVisibility(true), setQueryPage(propertyDetail?.slug) }}
            className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta py-[5px] smlg:py-2 cursor-pointer"
          // href={`tel:${data?.contactPhone}`}
          >
            <FiPhoneCall className="text-[16px]" />
            <p className="text-[12px] ">Book a visit</p>
          </a>
        </div>
      }
    </div>
  )
}

export default ListViewPropertyCard
