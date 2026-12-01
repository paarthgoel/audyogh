"use client";
import React, { useEffect, useState } from 'react'
import Breadcrumb from '@/components/atoms/Breadcrumb'
import { usePathname } from 'next/navigation';
import { useUserServicesContext } from '@/context/userServicesContext';
import dynamic from 'next/dynamic';
import { GoArrowRight } from 'react-icons/go';
import { FiPhoneCall } from 'react-icons/fi';
import { IoMdAdd } from 'react-icons/io';
import { FaMinus } from 'react-icons/fa';
import { useTable } from '@nextui-org/react';
import Image from 'next/image';
import WrapperComp from '@/components/atoms/WrapperComp';
const Loader = dynamic(() => import('@/components/atoms/Loader'));

const page = () => {
    const pathname = usePathname();
    const slug = pathname.split("/").pop();
    const [serviceDetail, setServiceDetail] = useState({});
    const [queryEmail, setQueryEmail] = useState('');
    const [queryNumber, setQueryNumber] = useState('');
    const [queryName, setQueryName] = useState('');
    const [isInCompareList, setIsInCompareList] = useState('');



    const { loading, getServiceBySlug } = useUserServicesContext();

    console.log("slug>>>>>>>", slug)

    useEffect(() => {
        fetchServiceDetail()
    }, [slug])

    const fetchServiceDetail = async () => {
        try {
            const result = await getServiceBySlug(slug)
            setServiceDetail(result)
        } catch (error) {
            console.log('error')
        }
    }


    const crumbs = [
        { label: "Home", path: "/" },
        { label: "Services", path: "/services" },
        { label: `${slug}`, path: `/service/${slug}` },
    ];




    return (
        <div className='px-5 sm:px-[60px] '>
      

            {
                loading ? <Loader /> : <WrapperComp overFlow=''>
      <div className='my-5'>
                <Breadcrumb crumbs={crumbs} />
            </div>
                    {/* IMAGE SECTION */}
                    <div className='w-full h-full  rounded-xl overflow-hidden'>
                        <img className='w-full h-full ' src={serviceDetail?.mainImage} alt="" />
                    </div>

                    {/* DETAIL SECTION */}

                    <div className='flex'>

                        <div className='space-y-10 sm:space-y-20 mt-10 p-5'>
                            <h1 className='text-gray-800 text-3xl  font-bold'>{serviceDetail?.title}</h1>
                            <div className='space-y-10'>
                                <p className='text-[16px]' dangerouslySetInnerHTML={{
                                    __html: serviceDetail?.description || "",
                                }}></p>
                            </div>
                        </div>
                        {/* CONTACT SECTION */}
                        <div className="sticky top-[120px] flex h-max min-w-[350px] flex-col gap-5 rounded-2xl border border-basic px-4 py-5 lg:w-[350px]">
                            <div className="text-xl font-medium leading-[22.4px]">
                                Hello we are here to answer all your queries !!
                            </div>
                           
                            <div className="w-full border border-basic"></div>

                            <div className="flex flex-col gap-4">
                                <div className="text-xl font-medium leading-[22.4px]">
                                    Get in touch
                                </div>
                                <div className="flex flex-col gap-3">
                                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                        <Image
                                            src="/DefaultDP.webp"
                                            height={20}
                                            width={20}
                                            alt="Default DP"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter your name"
                                            value={queryName}
                                            onChange={(e) => {
                                                setQueryName(e.target.value);
                                            }}
                                            className="border-none bg-transparent outline-none"
                                        />
                                    </div>
                                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                        <Image
                                            src="/PhoneIcon.svg"
                                            height={20}
                                            width={20}
                                            alt="Phone number icon"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter phone number"
                                            value={queryNumber}
                                            onChange={(e) => {
                                                setQueryNumber(e.target.value);
                                            }}
                                            className="border-none bg-transparent outline-none"
                                        />
                                    </div>
                                    <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                        <Image
                                            src="/AtTheRate.svg"
                                            height={20}
                                            width={20}
                                            alt="At the rate icon"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Enter your email"
                                            value={queryEmail}
                                            onChange={(e) => {
                                                setQueryEmail(e.target.value);
                                            }}
                                            className="border-none bg-transparent outline-none"
                                        />
                                    </div>
                                </div>

                                <button className="flex h-14 w-full items-center justify-center gap-6 rounded-70 border border-cta-darker bg-cta-darker text-white">
                                    <div className="font-medium leading-[15.68px] lg:leading-[17.92px]">
                                        Submit
                                    </div>
                                    <GoArrowRight className="h-6 w-6" />
                                </button>
                            </div>
                        </div>

                    </div>

                </WrapperComp>
            }


        </div>
    )
}








export default page
