"use client";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import React, { useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import Link from 'next/link';
import Breadcrumb from '@/components/atoms/Breadcrumb';

const ServicePageRightSideContainer = ({services=[]}) => {


  const crumbs = [
    { label: "Home", path: "/" },
    { label: "Services", path: "/services" },
  ];

  return (
    <div className='w-full space-y-10 rounded-2xl overflow-hidden'>
      <div className='my-5'>
        <Breadcrumb crumbs={crumbs} />
      </div>
      {/* MAIN SECTION */}
      <div className='space-y-10 pb-10'>
        {
          services?.map((service, index) => (
            <div key={index}>
              <div className='w-[100%] min-h-[300px] flex flex-col   sm:flex-row rounded-2xl  overflow-hidden '>
              
                <div className='relative w-full sm:w-[30%]'>
                  <img className='w-full h-full object-cover' src={service?.mainImage} alt="backgorund image" />
                  <div className='absolute bg-gray-800/30 p-3 sm:p-10 flex flex-col justify-center top-0 left-0 w-full h-full'>
                    <p className='text-lg text-white'>EXPLORE</p>
                    <Link href={`/services/${service?.slug}`}>
                    <h1 className='text-2xl text-white mt-2'>{service?.title}</h1>
                    </Link>
                    <Link href={`/services/${service?.slug}`}>
                    <button className='bg-primary mt-4 w-fit text-white p-2 px-4 text-md rounded-md'>
                      View
                    </button>
                    </Link>
                  </div>
                </div>
             
                <div className=' bg-primary_color p-4 w-[100%] sm:w-[70%]' >
                  <SliderComp serviceTitle={service?.title} sliderData={service?.services} />
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}


//SLIDER COMPONENT
const SliderComp = ({sliderData=[],serviceTitle=''}) => {
  const [swiperInstance, setSwiperInstance] = useState(null);
  const moreData = [...sliderData,...sliderData];

  //NEXT SLIDE HANDLER FUNCTION
  const handleNextSlide = () => {
    if (swiperInstance) {
      swiperInstance.slideNext();
    } else {
      console.error("Swiper instance not ready");
    }
  };
  //PREV SLIDE HANDLER FUNCTION
  const handlePrevSlide = () => {
    if (swiperInstance) {
      swiperInstance.slidePrev();
    } else {
      console.error("Swiper instance not ready");
    }
  };

  const [windowWidth, setWindowWidth] = useState(0);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const slidesPerView = windowWidth < 640 ? 1 : windowWidth < 768 ? 2 : 3;

  return (
    <div className="relative" >
      <IoIosArrowBack size={30} className='text-white bg-gray-800 p-2 rounded-full absolute top-1/2 left-5 -translate-y-1/2 z-50 cursor-pointer' onClick={() => handlePrevSlide()} />
      <Swiper
        modules={[Pagination, Navigation]}
        slidesPerView={slidesPerView}
        loop={true}
        spaceBetween={20}
        centeredSlides={false}
        effect={"slide"}
        onSwiper={setSwiperInstance}
    
      >
        {(sliderData?.length > 6 ? sliderData : moreData)?.map((item, index) => (
          <SwiperSlide
            key={index}
            className="max-w-[1000px]"
          >
            <Link href={`/services/${serviceTitle}/${item?.slug}`}>
              <div className="">
                <div className='rounded-xl overflow-hidden'>
                  <img className=' w-full object-cover' src={item?.mainImage} alt="banner" />
                </div>
                <h2 className='text-white text-[16px]  sm:text-lg text-center '>{item?.title}</h2>

              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
      <IoIosArrowForward size={30} className='text-white bg-gray-800 p-2 rounded-full absolute top-1/2 right-5 -translate-y-1/2 z-50 cursor-pointer' onClick={() => handleNextSlide()} />
    </div>
  )
}

export default ServicePageRightSideContainer
