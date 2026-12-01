"use client";
import React, { useEffect, useState } from "react";
import { GoArrowRight } from "react-icons/go";
import { BlogSampleData } from "@/testdata/blog-data";
import dynamic from "next/dynamic";
import { useUserBlogContext } from "@/context/userBlogContext";
import { useRouter } from "next/navigation";
import WrapperComp from "../atoms/WrapperComp";

const BlogItem = dynamic(() => import("./BlogItem"));
const HeadingAndButton = dynamic(
  () => import("@/components/atoms/HeadingAndButton/HeadingAndButton"),
);

interface BlogData {
  title: string;
  content: string;
  bannerImage: string;
  title_image: string;
  id: number;
  slug: string;
  createdAt: string;
  author: string;
}


const BlogSection = () => {
  const { fetchBlogs, blog } = useUserBlogContext();
  const router = useRouter();

  useEffect(() => {
    fetchBlogs()
  }, []);
  console.log('blog>>>>>', blog);
  return (
    <div className="mt-[60px] lg:mt-20">
      <WrapperComp>
        <div className="pt-5">
          <HeadingAndButton heading="Why Global Expansion Matters">
            <div className="flex">
              <button onClick={() => router.push(`/blog`)} className="flex items-center justify-center gap-3 rounded-70 border border-basic bg-secondary px-3 py-2 text-base font-medium text-cta-darker transition-all duration-300 ease-in-out hover:shadow-[0_0_5px_5px_rgba(2,45,66,0.5)]">
                <p className="text-sm cursor-pointer">View all</p>
                <GoArrowRight className="h-5 w-5" />
              </button>
            </div>
          </HeadingAndButton>
        </div>

        <div className="scrollbar-hidden mt-10 flex w-full items-center gap-5 lg:overflow-hidden p-1 overflow-y-auto scrollbar-hidden">
          {blog?.map((data: BlogData) => {
            return <BlogItem key={data.id} {...data} />;
          })}
        </div>

        <div className="lg:hidden flex items-center justify-center mt-10">
          <button className="bg-secondary flex items-center justify-center gap-3 rounded-70 border border-basic px-3 py-2 text-base font-medium text-cta-darker">
            <p className="text-sm">View all</p>
            <GoArrowRight className="h-5 w-5" />
          </button>
        </div>
      </WrapperComp>
    </div>
  );
};

export default BlogSection;
