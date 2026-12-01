"use client"
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { GoArrowRight } from 'react-icons/go';
import { useRouter } from "next/navigation";
import { pageTypeEnums, ROUTES } from "@/utils/navigation";
import { PropertiesDataInterface } from '@/utils/allInterfaces';
import dynamic from 'next/dynamic';
import QueryModal from '../atoms/QueryModal';
import WrapperComp from '../atoms/WrapperComp';
const WorldMapComponent = dynamic(() => import('./WorldMapComponent'));
const VerticalProperty = dynamic(() => import('../Listing/VerticalProperty'));




const CountriesListObject: { [key: string]: string } = {
  "india": "India",
  "africa": "Africa",
  "usa": "USA",
}


const WorldMapListing = ({ data }: { data: PropertiesDataInterface[] }) => {
  const router = useRouter();
  const [listData, setListData] = useState<PropertiesDataInterface[]>();
  const [selectedCountry, setSelectedCountry] = useState<string>('india'); // 
  const [selectedCountryData, setSelectedCountryData] = useState<PropertiesDataInterface[]>([]);
  const trackScrollRef = useRef<HTMLDivElement>(null);
  const [bookAVisitModalVisibility, setBookAVisitModalVisibility] = useState<boolean>(false);
  const [queryPage, setQueryPage] = useState<string>('');

  useEffect(() => {
    console.log("the data in the map is ", data);
    const filterData = data?.filter((item) => item.country.toLowerCase() === selectedCountry.toLowerCase());
    console.log("the filter data is ", filterData);
    setSelectedCountryData(filterData);
  }, [])


  const handleCountryData = (country: string) => {
    const filterData = data?.filter((item) => item.country.toLowerCase() === country.toLowerCase());
    setSelectedCountryData(filterData);
    setSelectedCountry(country);
  }

  const handleScrollRight = () => {
    if (trackScrollRef.current) {
      trackScrollRef.current.scrollBy({
        left: 1000,
        behavior: "smooth",
      });
    }
  };
  const handleScrollLeft = () => {
    if (trackScrollRef.current) {
      trackScrollRef.current.scrollBy({
        left: -1000,
        behavior: "smooth",
      });
    }
  };


  const handleAddToCompareList = (id: string) => {
    // Add the property to the compare list
  }

  return (
    <div className='bg-cta-darker'>
      <WrapperComp>
        <div className="flex flex-row items-center lg:h-[780px] h-[713px] w-full lg:space-x-4  overflow-hidden lg:py-15 py-10 justify-center mt-[60px] lg:mt-20 gap-5  ">
          <div className='col-span-6 w-1/2 px-3 hidden lg:block'>

            <WorldMapComponent country={selectedCountry} />
          </div>

          <div className="col-span-12 w-full lg:col-span-6 lg:w-1/2 h-full">
            <div className="flex flex-col gap-10">
              <div className="flex lg:justify-between justify-center lg:pr-15 p-0">
                <div className=" text-[32px] leading-[38.4px] text-white font-normal">Grow your world in ours</div>
                <div className="lg:flex hidden ">
                  <button className="flex items-center justify-center gap-3 rounded-70 border border-basic px-3 py-2 text-base font-medium text-white transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(256,256,256,0.5)]" onClick={() => router.push(ROUTES.LISTING)}>
                    <p className="text-sm">Explore all</p>
                    <GoArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className='flex gap-2 justify-center lg:justify-start'>
                {Object.keys(CountriesListObject).map((element, index) => {
                  return (
                    <button key={index}
                      className={`cursor-pointer rounded-70 border border-basic px-3 py-1 text-sm ${selectedCountry === element ? "text-secondary bg-primary border-primary" : "bg-secondary hover:text-primary"}`}
                      onClick={() => handleCountryData(element)}
                    >
                      {CountriesListObject[element]}
                    </button>
                  );
                })}
              </div>



              <div
                className="relative"
                style={{
                  background: "linear-gradient(to right, rgba(2, 45, 66, 0) 0%, #022d42 100%)",
                }}
              // ref={trackScrollRef}
              >
                <div className='flex  gap-6 overflow-auto scrollbar-hidden lg:pr-6' ref={trackScrollRef}>

                  {selectedCountryData && selectedCountryData?.map((data) => (
                    <VerticalProperty setQueryPage={setQueryPage} setBookAVisitModalVisibility={setBookAVisitModalVisibility} key={data._id} {...data} onPropertyClick={handleAddToCompareList} />
                  ))}
                </div>

                <div className='absolute top-1/2 right-5 h-10 w-10 lg:flex justify-center items-center rounded-full bg-white cursor-pointer  border-none hidden ' onClick={handleScrollRight} style={{
                  boxShadow: "0px 0 30px rgba(2, 45, 66, 0.75)",
                }}>

                  <Image src="Arrow-right-simple.svg" height={24} width={24} alt='Arrow-right-simple' />
                </div>
              </div>

              <div className="flex lg:hidden justify-center ">
                <button className="flex items-center justify-center gap-3 rounded-70 border border-white px-3 py-2 text-base font-medium text-white border-opacity-25">
                  <p className="text-sm">Explore all</p>
                  <GoArrowRight className="h-5 w-5" />
                </button>
              </div>

            </div>
          </div>
        </div>
      </WrapperComp>
      <QueryModal setModalVisibility={() => setBookAVisitModalVisibility(false)} visibility={bookAVisitModalVisibility} modalName='Book a visit' type={pageTypeEnums[2]} page={queryPage} />
    </div>
  );
};

export default WorldMapListing;
