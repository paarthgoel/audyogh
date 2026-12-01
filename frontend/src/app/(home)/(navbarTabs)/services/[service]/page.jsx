"use client";
import React, { useEffect, useState } from 'react'
import { useUserServicesContext } from '@/context/userServicesContext';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import WrapperComp from '@/components/atoms/WrapperComp';
import { UseAppContext } from '@/context';
const Loader = dynamic(() => import('@/components/atoms/Loader'));

const page = () => {
  const pathname = usePathname();
  const slug = pathname.split("/").pop();
  const [serviceCategoryDetail, setServiceCategoryDetail] = useState()

  const { loading, getServiceCategoryBySlug } = useUserServicesContext();
  const {setPageLoading,pageLoading} = UseAppContext()



  useEffect(() => {
    fetchEachServiceCategoryDetail()
    
  }, [slug])

  useEffect(()=>{
    setPageLoading(false)
  },[])

  const fetchEachServiceCategoryDetail = async () => {
    try {
      const result = await getServiceCategoryBySlug(slug)
      setServiceCategoryDetail(result.serviceCategory)
    } catch (error) {
      console.log('errror>>>>>')
    }
  }

  console.log('servic detail>>>>>>>', serviceCategoryDetail)


  return (
    <div className='md:px-[60px] px-[20px] '>

      {
       ( loading || pageLoading) ? <Loader /> : <WrapperComp className='relative  w-full'>

          <div
            style={{
              backgroundImage: `url('${serviceCategoryDetail?.mainImage}')`, // Replace with your image path
              backgroundSize: "cover", // Ensures the image covers the entire container
              backgroundPosition: "center", // Centers the image
            }}

            className={`relative  rounded-xl  inset-0  bg-cover bg-center left-0 top-0 w-full h-full p-3 sm:p-5  md:p-10`}>
            <div className='z-10'>
              <h1 className='text-green-700 text-[32px] sm:text-[60px] md:text-[80px] font-bold'>
                {serviceCategoryDetail?.title}</h1>

              <p className='text-md text-white max-w-[900px] mt-20' dangerouslySetInnerHTML={{
                __html: serviceCategoryDetail?.description || "",
              }}>
              </p>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-5'>
            {
              serviceCategoryDetail?.services?.map((item, index) => (
                <Link href={`/services/${serviceCategoryDetail?.title}/${item?.slug}`}>

                  <div key={item._id} className='h-fit'>
                    <img className='h-[300px] w-full rounded-lg object-cover' src={item?.mainImage} alt="image" />
                    <h1 className='text-center text-xl font-bold text-gray-800'>{item?.title}</h1>
                  </div>
                </Link>
          
              ))
            }
          </div>
        </WrapperComp>
      }


    </div>
  )
}

export default page
