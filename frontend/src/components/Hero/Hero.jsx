"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { UseAppContext } from "@/context";
import WrapperComp from "../atoms/WrapperComp";
const SearchBar = dynamic(() => import("../SearchBar/SearchBar"));


const Hero = () => {
  const { setHeroVisible } = UseAppContext();
  const defaultSearches = [
    "Mumbai",
    "Industrial parks",
    "Australia",
    "Kandevali East",
  ];

  const [popularSearches, setPopularSearches] = useState(defaultSearches);

  useEffect(() => {
    setPopularSearches(defaultSearches);
  }, []);

  const words = ["Industrial Property", "IT Park", "Warehouse", "Plot"];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimate(false);
      setTimeout(() => {
        setCurrentWordIndex((prevIndex) => (prevIndex + 1) % words.length);
        setAnimate(true);
      }, 100);
    }, 3000);

    return () => clearInterval(interval);
  }, [words.length]);

  useEffect(() => {
    const heroElement = document.getElementById("HomeHeroComponent");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setHeroVisible(!entry.isIntersecting);
        });
      },
      { threshold: 0.1 },
    );

    if (heroElement) {
      observer.observe(heroElement);
    }

    return () => {
      if (heroElement) {
        observer.unobserve(heroElement);
      }
    };
  }, []);

  return (
    <div className="relative mt-5  " id="HomeHeroComponent">
      <WrapperComp className={''}>

      <div className="relative flex">
        <div className="hidden min-w-full overflow-hidden rounded-32 ssm:flex">
          <Image
            src="/Hero.png"
            alt="Logo"
            width={1320}
            height={366}
            className="min-h-[500px] scale-y-[110%] object-fill lg:h-[400px] lg:w-full"
          />
        </div>

        <div className="flex h-[400px] w-full overflow-hidden rounded-20 ssm:hidden bg-cta-darker">
          <Image src="HeroMobile.svg" alt="Logo" fill className="object-fill" />
        </div>

        <div className="absolute left-1/2 top-[30%] flex h-[190px] max-w-[393px] -translate-x-1/2 -translate-y-1/2 transform flex-col gap-1 text-center text-[32px] font-normal leading-[38.4px] text-secondary lg:top-[40%] lg:text-[48px] lg:leading-[57.6px]">
          <div className="whitespace-nowrap font-youth">
            We help people
            <br />
            get their dream
          </div>
          <div className="text-wrapper">
            <p
              className={`tracking-tighter-[2%] font-dm-serif-display text-primary ${
                animate ? "text-changing" : ""
              }`}
            >
              {words[currentWordIndex]}
            </p>
          </div>
        </div>
      </div>

      </WrapperComp>
      <div
        className="top-[80%] absolute left-1/2 hidden z-[99] -translate-x-1/2 -translate-y-1/2 transform justify-center rounded-full bg-white shadow-lg lg:flex"
        style={{ boxShadow: "0px 4px 30px 0px rgba(0, 0, 0, 0.05)" }}
      >
        <SearchBar width={660} height={54} icon_size={46} />
      </div>

      {/* <div className="mx-auto mt-14 hidden h-[28px] w-[560px] flex-wrap items-baseline justify-center gap-2 whitespace-nowrap text-xs font-normal lg:flex">
        <div className="">Popular Search</div>
        {popularSearches.map((search, index) => (
          <div
            key={index}
            className="flex h-[28px] cursor-pointer items-center rounded-[70px] border border-basic bg-[#FFFFFF] px-3 hover:bg-basic"
          >
            {search}
          </div>
        ))}
      </div> */}
    </div>
  );
};

export default Hero;
