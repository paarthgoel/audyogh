
"use client"
import Loader from '@/components/atoms/Loader';
import BlogItem from '@/components/BlogSection/BlogItem';
import { UseAppContext } from '@/context';
import { useUserBlogContext } from '@/context/userBlogContext';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { GoArrowRight, GoShareAndroid } from 'react-icons/go';
import GetInTouchModal from "../../../../components/atoms/GetInTouchModal"



const page = () => {
  //CONTEXT COFIG
  const { blog, getBlogBySlug, fetchBlogs } = useUserBlogContext()
  const { pageLoading, setPageLoading } = UseAppContext();

  //HOOKS CONFIG
  const pathname = usePathname();
  const slug = pathname.split("/").pop();

  //STATE CONFIG
  const [blogDetail, setBlogDetail] = useState({});
  const [isSharing, setIsSharing] = useState(false);


  //USEEFFECT HOOK'S
  useEffect(() => {
    setPageLoading(false);
    fetchBlogs()
  }, [])

  useEffect(() => {
    if (slug) {
      fetchBlogDetail()
    }
  }, [slug])

  async function fetchBlogDetail() {
    const result = await getBlogBySlug(slug)
    setBlogDetail(result)
  }


  console.log('blog detail>>>>>>', blogDetail)


  const handleAddToCompareList = () => {
    // addToCompareListData(resellPropertiesDetail);
    toast.success("Property added to compare list");
  };
  const handleRemovalFromCompareList = () => {
    // removeFromCompareListData(resellPropertiesDetail?._id);
    toast.success("Property removed from compare list");
  };


  const handleShare = async () => {
    if (navigator.share) {
      try {
        setIsSharing(true);
        await navigator.share({
          title: blogDetail?.title,
          text: "Check out this blog post!",
          url: `${window.location.origin}/blog/${blogDetail?.slug}`,
        });
        setIsSharing(false);
      } catch (error) {
        console.error("Error sharing:", error);
        setIsSharing(false);
      }
    } else {
      alert("Sharing is not supported in this browser.");
    }
  };


  // const captureAndShare = async () => {
  //   // console.log("hello");
  //   if (!divRef.current) return;

  //   // Capture div as image
  //   // const canvas = await html2canvas(divRef.current);
  //   // const imageDataUrl = canvas.toDataURL("image/png");

  //   // console.log(imageDataUrl);

  //   // Upload image or use base64 (WhatsApp needs a hosted image)
  //   // const blob = await fetch(imageDataUrl).then((res) => res.blob());

  //   // Option 1: Upload to an image hosting service (e.g., Imgur, Cloudinary)
  //   // const formData = new FormData();
  //   // formData.append("upload", blob);

  //   // Replace with your image upload API
  //   // const uploadUrl = IMAGE_BASE_URL + UPLOAD_IMAGE_API;

  //   try {
  //     // const response = await fetch(uploadUrl, {
  //     //   method: "POST",
  //     //   body: formData,
  //     // });

  //     // const data = await response.json();
  //     // const imageUrl = IMAGE_BASE_URL + data.url; // Get the uploaded image URL

  //     // Share on WhatsApp
  //     // const text = "Check out this image!";
  //     const programUrl = `https://jaipurliteraturefestival.org/programme?program_id=${
  //       data?.id
  //     }&program_name=${encodeURIComponent(data?.name)}&date=${currentDate}`;
  //     const text = `${formatDate(data?.date)} | ${
  //       toggleTimeSlot ? convertISTtoGMT(data?.time_slot) : data?.time_slot
  //     }\n\n${data?.name}\n\n${data?.location}\n\nHall: ${data?.hall_name}\n\n${
  //       data?.description.replace(/<\/?[^>]+(>|$)/g, "").slice(0, 150) +
  //       (data?.description?.replace(/<\/?[^>]+(>|$)/g, "").length < 150
  //         ? ""
  //         : "...")
  //     }\n\n${
  //       categoryData?.[4]?.data?.length > 0
  //         ? "Presented by " +
  //           categoryData?.[4]?.data?.map((item) => item?.value).join(", ")
  //         : ""
  //     }\n\n${
  //       categoryData?.[9]?.data?.length > 0
  //         ? "Offered to " +
  //           categoryData?.[9]?.data?.map((item) => item?.value).join(", ")
  //         : ""
  //     }\n\n${
  //       categoryData?.[10]?.data?.length > 0
  //         ? "Supported by " +
  //           categoryData?.[10]?.data?.map((item) => item?.value).join(", ")
  //         : ""
  //     }${programUrl}\n\n👆Click here to view more details`;
  //     const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
  //       text
  //     )}`;
  //     window.open(whatsappUrl, "_blank");
  //   } catch (error) {
  //     console.error("Error uploading image:", error);
  //   }
  // };

  function formatDateToIST(dateString) {
    const date = new Date(dateString);
  
    // Convert to Indian Standard Time (IST)
    const options = { 
      year: '2-digit', 
      month: '2-digit', 
      day: '2-digit' 
    };
  
    const indianDate = date.toLocaleString('en-IN', { 
      ...options, 
      timeZone: 'Asia/Kolkata' 
    });
  
    // Convert the date into MM-DD-YY format
    const [month, day, year] = indianDate.split('/'); 
    const formattedDate = `${month}-${day}-${year}`;
  
    return formattedDate;
  }

  return (
    <div className='px-[20px] md:px-[60px] flex'>

      {
        pageLoading ? <Loader /> : <div className="mt-6 flex h-full w-full flex-col gap-4 lg:flex-row lg:gap-6">

          <div className="flex flex-1 flex-col gap-4 lg:gap-5 overflow-x-auto">
            <img src={blogDetail?.bannerImage} width={1000} height={400} className='w-full h-[400px] object-cover rounded-xl' />

            <div className='mt-5 flex justify-between items-center'>
              <div>
                <h1 className='font-bold lg:font-medium lg:text-[32px] text-gray-800'>{blogDetail?.title}</h1>
                <p className='font-medium text-gray-400 text-[18px]'> {blogDetail?.author !== "" && `${blogDetail.author}${" "} |`} {formatDateToIST(blogDetail?.createdAt)}</p>
              </div>
              <GoShareAndroid onClick={handleShare} className='text-4xl  p-2 bg-gray-200 rounded-full object-contain cursor-pointer' />
            </div>

            {/* LINE */}
            <hr className='text-gray-500 my-5' />

            {/* DESCRIPTION SECTION */}

            <div dangerouslySetInnerHTML={{
              __html: blogDetail?.content || "",
            }} />



            {/* RELATED BLOGS  SECTION*/}
            <div className='mt-10 space-y-5'>
              <h1 className='font-youth lg:font-medium lg:text-[32px] lg:text-black lg:leading-10  leading-[28.8px] text-2xl font-medium"'>Related Blogs</h1>
              <div className="scrollbar-hidden  flex w-full items-center gap-5  p-1 overflow-y-auto scrollbar-hidden">
                {blog?.map((data) => {
                  return <BlogItem slug="1234" key={data.id} {...data} />;
                })}
              </div>
            </div>

          </div>
          {/* CONTACT US SECTION */}
         <GetInTouchModal/>
        </div>
      }

    </div>
  )
}

export default page
