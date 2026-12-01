"use client"
import React, { useEffect } from 'react'
import { useUserBlogContext } from '@/context/userBlogContext'
import Image from 'next/image';
import { UseAppContext } from '@/context';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import WrapperComp from '@/components/atoms/WrapperComp';
const Loader = dynamic(() => import("@/components/atoms/Loader"));

const page = () => {
    //CONTEXT CONFIG
    const { fetchBlogs, blog } = useUserBlogContext()
    const { pageLoading, setPageLoading } = UseAppContext();
 

    React.useEffect(() => {
        setPageLoading(false);
    }, []);

    useEffect(() => {
        fetchBlogs()
    }, [])

    return (
     <WrapperComp>
      <h1 className='font-banana text-xl my-10 font-bold'>Latest Articles</h1>
{
          pageLoading ? <Loader /> : <div className='space-y-10 '>
          <div className='grid grid-cols-1  md:grid-cols-2  lg:grid-cols-3  smxl:grid-cols-4 gap-5'>

          {blog?.map((item, index) => (
              <ArticleCard key={item?._id} data={item}/>
          ))}
          </div>

      </div>
}
     </WrapperComp>



    )
}




// const BlogCard = ({ data = {} }) => {
//     const router = useRouter()
//     return (
//         <div onClick={()=>router.push(`/blog/${data?.slug}`)} className="mx-auto bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden flex flex-col md:flex-row  cursor-pointer ">
//             {/* Image Section */}
//             <div className="flex-shrink-0 w-full  md:w-[400px] h-[34vw] md:h-[300px]">
//                 <img
//                     src={data?.bannerImage} // Replace with the actual image path
//                     alt="The Home Loan Handbook"

//                     className="object-cover w-full h-full"
//                 />
//             </div>

//             {/* Content Section */}
//             <div className="p-4 md:p-6">
//                 <h2 className="text-[20px] md:text-2xl font-bold mb-2">{data?.title}</h2>
   
//                 <div
//                   className={`text-[16px] text-gray-800 mb-4`}
//                   dangerouslySetInnerHTML={{
//                     __html: data?.content || "",
//                   }}
//                 ></div>
//                 <div className="text-gray-500 text-sm">
//                     <span>Sniploan Admin</span>
//                     <span className="mx-2">·</span>
//                     <span>2024-12-31</span>
//                 </div>
//             </div>
//         </div>
//     );
// }
const ArticleCard = ({data={}}) => {
  const router = useRouter();
    return (
      <div onClick={()=>router.push(`/blog/${data?.slug}`)} className="w-full bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer">
        {/* Image Section */}
        <div className="w-ful rounded-xl h-[400px] overflow-hidden relative">
          <img
            src={data?.bannerImage} // Replace with actual image path
            alt="Mumbai's Top Water Parks"
            className="w-full  h-full object-cover"
          />
        {/* Content Section */}
        <div className="absolute bottom-0 pt-10 left-0 px-4 w-full h-1/3 bg-gradient-to-t from-gray-300/80 via-black/30 to-transparent">
                {/* Author, Date, Category */}
                {/* <div className="text-sm flex items-center gap-2 text-white">
            <span>Simar Nagi</span>
            <span className="text-gray-400">|</span>
            <span>20 Dec 2023</span>
          </div> */}
  
          {/* Title */}
          <h3 className="mt-2 text-[24px] font-bold text-white cursor-pointer capitalize">
                {data?.title}
          </h3>

           <p dangerouslySetInnerHTML={{__html:data?.content || ''}} className="leading-none text-md font-bold  text-white cursor-pointer">

           </p>
        </div>
        </div>
  
      </div>
    );
  };


export default page
