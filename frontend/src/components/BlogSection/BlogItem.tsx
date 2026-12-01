import { ROUTES } from "@/utils/navigation";
import { removeHtmlTagFromContent } from "@/utils/stringFunctions";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
``

interface BlogItemProp {
  title: string;
  content: string;
  bannerImage: string;
  title_image: string;
  id: number;
  slug: string;
  createdAt: string;
  author: string;
}



const BlogItem = (data: BlogItemProp) => {
  const [BlogData, setBlogData] = useState();
  const router = useRouter();

  const handleShowBolgDetail = () => {
    setBlogData(BlogData);
    router.push(`${ROUTES.BLOG}/${data.slug}`);
  };

  return (
    <div onClick={() => handleShowBolgDetail()} className="h-[397px] min-w-[312px] max-w-[312px] rounded-20 border border-basic flex-grow transition-all duration-300 ease-in-out hover:shadow-[0_0_20px_rgba(0,0,0,0.2)] my-3 cursor-pointer">
      <div className="relative h-[200px]">
        <img
          src={data?.bannerImage}
          alt="blog-image"
          className="rounded-t-20 h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-col justify-between gap-5 p-4">
        <div className="flex flex-col gap-5">
          <div className="line-clamp-3 text-base font-medium">
            {data?.title}
          </div>
          <div className="line-clamp-5 text-sm font-normal leading-[15.68px] text-light-gray">
            {removeHtmlTagFromContent(data?.content)?.length < 50 ? removeHtmlTagFromContent(data?.content) : `${removeHtmlTagFromContent(data?.content)}...`}
          </div>
        </div>
        <div className="text-xs font-medium text-red-600 underline">
          READ ARTICLE - &gt;
        </div>
      </div>
    </div>
  );
};

export default BlogItem;
