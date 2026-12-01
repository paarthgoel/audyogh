"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { FaCodeCompare } from "react-icons/fa6";
import { FaRegUserCircle, FaSearch } from "react-icons/fa";
import { GoArrowUpRight } from "react-icons/go";
import { navbarTabData } from "@/testdata/navbar-test-data";

import dynamic from "next/dynamic";
import CompareList from "../CompareList/CompareList";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UseAppContext } from "@/context";
import { Button } from "@nextui-org/react";
import WrapperComp from '@/components/atoms/WrapperComp'
const SearchBar = dynamic(() => import("@/components/SearchBar/SearchBar"));
const TabsMobileView = dynamic(() => import("@/components/Navbar/TabsMobileView"));
const MobileSearchComponent = dynamic(() => import("@/components/SearchBar/MobileSearchComponent")); // Import dynamically
import Cookies from "js-cookie";


interface TabData {
  image: string;
  sections: {
    heading: string;
    subheadings: any[];
  }[];
  redirect_url: string;
}
interface Tabs {
  [key: string]: TabData; // This allows any string key to map to the TabData type
}

const tabData: Tabs = navbarTabData;

const Navbar = () => {
  const { isHeroVisible, pageLoading } = UseAppContext()
  const [tabs, setTabs] = useState<Tabs>({});
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [openComparePopUp, setOpenComparePopUp] = useState<boolean>(false);
  const [openSideTabBar, setOpenSideTabBar] = useState<boolean>(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState<boolean>(false);
  const router = useRouter()

  useEffect(() => {
    setTabs(tabData);
  }, []);


  const { compareListData } = UseAppContext()
  const token = Cookies.get('token');
  console.log("token>>>>", token)

  return (

    <div className="sticky top-0 z-999 bg-[--bg-color] py-t ">
      <WrapperComp overFlow="">

        {openComparePopUp && <CompareList onClose={() => setOpenComparePopUp(false)} />}
        {openSideTabBar && <TabsMobileView onClose={() => setOpenSideTabBar(false)} />}
        {isMobileSearchOpen && (
          <MobileSearchComponent onClose={() => setIsMobileSearchOpen(false)} /> // Add MobileSearchComponent
        )}
        <div
          className={`h-[68px] lg:h-[115px] border-basic lg:py-0  pt-5  ${hoveredTab ? "border-none" : "border-0"}`}
        >
          <div className="flex relative h-9 lg:h-[60px] items-center justify-between">
            <Link href="/">
              <Image
                src="/Logo.png"
                alt="Logo"
                width={118}
                height={48}
                priority={true}
              />
            </Link>
            {!pageLoading && isHeroVisible && <SearchBar height={44} icon_size={36} />}


            <div className="flex h-9 lg:h-[88px] items-center   font-normal gap-2 lg:gap-0">
              <div className="lg:hidden  w-10 h-10 p-2 lg:w-full flex items-center justify-center lg:gap-3 lg:px-3 text-base text-cta-darker bg-basic lg:bg-transparent rounded-full lg:rounded-none cursor-pointer"
                onClick={() => setIsMobileSearchOpen(true)} // Set mobile search visibility

              >
                <FaSearch className=" h-5 w-5 z-100" />
              </div>

              <div className="relative  w-10 h-10 p-2 lg:w-full flex items-center justify-center lg:gap-3 lg:px-3 text-base text-cta-darker bg-basic lg:bg-transparent rounded-full lg:rounded-none cursor-pointer" onClick={() => {
                setOpenComparePopUp(!openComparePopUp);
              }}>
                <FaCodeCompare className="lg:h-6 lg:w-6 h-5 w-5" />
                <div className="hidden lg:block">Compare</div>
                {compareListData.length > 0 && <span className="absolute top-0 -right-0 w-4 h-4 bg-cta-darker text-white text-xs font-bold flex items-center justify-center rounded-full">
                  {compareListData.length}

                </span>}
              </div>

              <Button onClick={() => router.push('/post-property')} className="min-w-fit mx-2 border border-primary_color  text-primary_color bg-transparent lg:block hidden">Post Property</Button>
              {!token && <Button onClick={() => router.push("/login")} className="min-w-fit mx-2 bg-gray-800 text-white lg:block hidden px-6">Login</Button>}

              {
                token &&
                <div className="hidden lg:flex w-9 lg:w-full  items-center justify-center lg:gap-3 lg:px-3 text-base text-cta-darker bg-basic lg:bg-transparent rounded-full lg:rounded-none cursor-pointer" onClick={() => router.push("/login")}>
                  <FaRegUserCircle className="lg:h-6 lg:w-6 h-5 w-5" />
                  {/* <div className="">Login/Signup</div> */}

                </div>
              }
              <div className="lg:hidden w-10 h-10 p-2 lg:w-full flex items-center justify-center lg:gap-3 lg:px-3 text-base text-cta-darker bg-basic lg:bg-transparent rounded-full lg:rounded-none cursor-pointer" onClick={() => setOpenSideTabBar(!openSideTabBar)}>
                <img src={"MenuIcon.svg"} className="w-full h-full" alt="menu icon" />

              </div>

            </div>
          </div>
          <div className="hidden relative lg:flex h-[54px] items-center gap-8">
            {Object.keys(tabs).map((tab_name) => (
              <NavbarTab
                key={tab_name}
                tab_name={tab_name}
                hoveredTab={hoveredTab}
                setHoveredTab={setHoveredTab}
                redirect_url={tabs[tab_name].redirect_url}
              />
            ))}
            <div className="flex px-2 group hover:bg-primary-50 hover:text-primary_color text-black bg-[#fbfbfb] h-full flex-1 cursor-pointer items-center justify-between border-t-2 border-transparent transition-all duration-300 ease-in-out hover:border-cta-darker" onClick={() => router.push('/contact')}>
              <div>Contact Us</div>
              <div >{<GoArrowUpRight className="group-hover:rotate-90 duration-200" />}</div>
            </div>



          </div>
        </div>

      </WrapperComp>
      {/* <hr className={`${hoveredTab ? 'border-none' : 'border'}`} /> */}
      {hoveredTab && (

        <div className=" border-b">
          <WrapperComp overFlow="" className={'relative z-[999]'}>
            <div className="relative">

              <div
                style={{ boxShadow: '0px 0px 2px 0px 2px gray' }}
                className={`absolute z-999 grid  w-full top-0 left-0  grid-cols-10 gap-10 bg-white  px-2    py-2 transition-all duration-300 ease-in-out`}
                onMouseEnter={() => setHoveredTab(hoveredTab)}
                onMouseLeave={() => setHoveredTab(null)}
              >


                <div className="col-span-7 grid grid-cols-3  gap-10 pb-4 w-full px-1  ">
                  {tabs[hoveredTab].sections.map((section) => (
                    <div key={section.heading} className="min-w-[300px]">
                      <div className="mb-3 cursor-pointer text-xl font-medium">
                        {section?.heading}
                      </div>
                      {section?.subheadings?.map((subheading) => (
                        <p className="cursor-pointer text-[#72798A] hover:bg-primary-50 hover:text-primary_color duration-200" key={subheading?.slug}>
                          {subheading?.label}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </WrapperComp>

        </div>



      )}


    </div>
  );
};

const NavbarTab = ({
  tab_name,
  hoveredTab,
  setHoveredTab,
  redirect_url,
}: {
  tab_name: string;
  hoveredTab: string | null;
  setHoveredTab: (tab: string | null) => void;
  redirect_url: string;
}) => {
  const router = useRouter();
  return (
    <>
      <div
        onMouseEnter={() => setHoveredTab(tab_name)}
        onMouseLeave={() => setHoveredTab(null)}
        className="flex h-full flex-1 px-2 hover:bg-primary-50 hover:text-primary_color text-black bg-[#fbfbfb] cursor-pointer items-center justify-between border-t-2 border-transparent transition-all duration-300 ease-in-out hover:border-cta-darker" onClick={() => router.push(redirect_url)}
      >
        <div className="">{tab_name}</div>
        <div
          className={`transform transition-transform duration-300 ease-in-out ${hoveredTab === tab_name ? "rotate-90" : "rotate-0"
            }`}
        >
          {<GoArrowUpRight />}
        </div>
      </div>
    </>
  );
};

export default Navbar;
