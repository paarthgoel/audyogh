"use client";
import { CountryEnums, ServicesEnums } from "@/utils/navigation";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import ServicePageRightSideContainer from '@/components/ServicesComponent/ServicePageRightSideContainer';
import { useUserServicesContext } from '@/context/userServicesContext'
import { AppWrapper, UseAppContext } from "@/context";
import Footer from "@/components/Footer/Footer";
import OverLay from "@/components/atoms/OverLay"
import WrapperComp from "@/components/atoms/WrapperComp";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const Loader = dynamic(() => import("@/components/atoms/Loader"));
const ServiceFilterSection = dynamic(
  () =>
    import(
      "@/components/ListingPageComponents/FilterSection/ServiceFilterSection"
    ),
);
const Image = dynamic(() => import("next/image"));

const ServicePage = () => {
  return (
    <Suspense fallback={<Loader />}>
      <ServicePageSuspense />
    </Suspense>
  );
};

const SampleFilterData = {
  serviceType: {
    type: "text",
    options: Object.values(ServicesEnums),
  },
  // state: {
  //   type: "text",
  //   options: [
  //     "Rajasthan",
  //     "Gujarat",
  //     "Maharashtra",
  //     "Punjab",
  //     "Haryana",
  //     "Uttar Pradesh",
  //     "Madhya Pradesh",
  //   ],
  // },
  // city: {
  //   type: "text",
  //   options: [
  //     "Jaipur",
  //     "Jodhpur",
  //     "Udaipur",
  //     "Ajmer",
  //     "Kota",
  //     "Bikaner",
  //     "Alwar",
  //     "Banglore",
  //     "Mumbai",
  //   ],
  // },
  // country: {
  //   type: "text",
  //   options: Object.values(CountryEnums),
  // },
};



const defaultCategory = {
  "/services": [],
};

const ServicePageSuspense = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

    const { pageLoading, setPageLoading } = UseAppContext();
  
    React.useEffect(() => {
      setPageLoading(false);
    }, []);


  const [orderBy, setOrderBy] = useState("Latest");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isExpandOpen, setIsExpandOpen] = useState(false);
  const [listData, setListData] = useState([]);

  const [openFilterTab, setOpenFilterTab] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const { fetchServiceCategory, returnAllServices,services, Loading } = useUserServicesContext();

  const [
    initialSelectedCategoryWithFilters,
    setInitialSelectedCategoryWithFilters,
  ] = useState({});

  useEffect(() => {
    const something = Object.fromEntries(searchParams.entries());

    let query = {};

    if (Object.keys(something).length !== 0) {
      setInitialSelectedCategoryWithFilters({});

      for (const key in something) {
        const values = something[key].split(",");
        query[key] = values;
        setInitialSelectedCategoryWithFilters((prev) => ({
          ...prev,
          [key]: values,
        }));
      }
    }
    query = { ...query, category: defaultCategory[pathname] };


    setIsLoaded(true);
  }, [searchParams]);

  useEffect(() => {
    fetchServiceCategory()
    setIsLoaded(true);
    fetchAllServices();
  }, []);

  const fetchAllServices = async() =>{
    try {
      const result  = await returnAllServices()
       console.log('resutl>>>>>>',result)
    } catch (error) {
       console.log('error>>>',error)
    }
  }



  const clearAllCategories = () => {
    setSelectedCategories([]);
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

  const handleApplyFilters = (textFilters) => {
    setIsLoaded(false);
    const allFilters = { ...textFilters };

    const query = {};

    Object.entries(allFilters).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length > 0) {
        query[key] = value.join(",");
      }
    });

    if (Object.keys(query).length === 0) {
      setInitialSelectedCategoryWithFilters({});
      router.push(pathname);
      return;
    }

    const url = `${pathname}?${new URLSearchParams(query).toString()}`;

    router.push(url);
  };




  return (
  

      pageLoading ? <Loader/> : 
      <WrapperComp className="">
        {
          Loading ? <Loader /> : <div className="w-full   ">
            {/* <div className="flex h-[56px] items-center justify-end  bg-secondary p-5 lg:justify-between lg:p-3">
              <p className="hidden text-[14px] font-medium leading-[15px] lg:block">
                {`Showing ${services?.length} results`}
              </p>
            </div> */}
          
              <ServicePageRightSideContainer services={services} />
        
          </div>
        }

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
      </WrapperComp>

   

  );
};

// const ServiceItem = (data) => {
//   return (
//     <div className="relative my-3 flex h-max min-w-[312px] cursor-pointer flex-col overflow-visible rounded-20 border border-basic bg-secondary transition-all duration-300 ease-in-out hover:shadow-[0_0_30px_rgba(0,0,0,0.08)]">
//       <div className="relative h-[180px] min-w-[312px]">
//         {/* <Image
//           src={`/${data?.mainImage}` || "/testing.jpg"}
//           alt="property-image"
//           fill
//           className="rounded-t-20 object-fill"
//         /> */}
//       </div>

//       {/* <div className="border-b border-basic p-4">
//         <div className="mb-6 flex flex-col gap-2">
//           <p className="text-base">{data?.title}</p>
//           <p className="text-sm">{capitalizeWords(data?.serviceType)}</p>
//           <p className="text-xs text-light-gray">
//             {capitalizeWords(data?.city)} {",  "}
//             {capitalizeWords(data?.state)}
//             {",  "}
//             {capitalizeWords(data?.country)}
//           </p>
//         </div>
//       </div> */}
//     </div>
//   );
// };

export default ServicePage;
