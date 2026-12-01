"use client";
import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/navigation";

const CollectionItem = () => {
  const router = useRouter();

  const handleClick = (value) => {
    router.push(`/listing?parkType=${value}`);
  };

  return (
    <div>
      {/* desktop  */}
      <div className=" lg:block hidden">
      <div className="mt-6  w-full gap-4 lg:flex lg:flex-wrap">
        {/* Card 1 */}
        <div className="min-w-[300px] flex-1 gap-2  ">
          <div className="grid w-full grid-cols-1 gap-2 md:grid-cols-2">
            <div className="relative col-span-2 min-h-[180px] w-full overflow-hidden rounded-[20px] group bg-[#C6F8FF] sm:col-span-1 sm:min-h-[200px] lg:col-span-2" onClick={()=>handleClick('Manufacturing Park')}>
              <div className="relative z-10 flex h-full cursor-pointer items-start justify-between p-4">
                <p className="h-[54px] relative top-0 w-[103px] text-[24px] font-medium leading-[26.88px] text-[#00343C]">
                  Manufacturing Park
                </p>
                <div className="flex-shrink-0">
                  <Image
                    src="https://fossip-restaurants-storage.s3.ap-south-1.amazonaws.com/indlay+assets/manufacturing_and_industrial_park.png"
                    alt="Manufacturing Park"
                    width={380}
                    height={300}
                    objectFit="contain"
                    className="absolute bottom-0 right-0 h-auto group-hover:scale-105 duration-300"
                  />
                </div>
              </div>
            </div>

            <div className="relative h-[276px] w-full overflow-hidden rounded-[20px] bg-[#F9D5FF] group" onClick={() => handleClick('Chemical Park')}>
              <div className="flex h-full cursor-pointer flex-col">
                <p className="mx-auto mt-7 min-h-[54px] min-w-[103px] max-w-[80%] text-center text-[24px] font-medium leading-[26.88px] text-[#44004F]">
                Chemical Park
                </p>
                <img
                  src="/chemical_park.png"
                  alt="Automobile Park"
                
                 
                  className="mt-auto w-full bottom-0 right-0 h-auto group-hover:scale-105 duration-300"
                  // layout="fill"
                  objectFit="contain"
                />
              </div>
            </div>

            <div className="relative h-[276px] w-full overflow-hidden rounded-[20px] bg-[#E8DFFF] group" onClick={() => handleClick('Pharma Park')}>
              <div className="flex h-full cursor-pointer flex-col">
                <p className="mx-auto mt-7 min-h-[54px] min-w-[103px] max-w-[80%] text-center text-[24px] font-medium leading-[26.88px] text-[#44004F]">
                  Pharma Industrial Park
                </p>
                <Image
                  src="https://fossip-restaurants-storage.s3.ap-south-1.amazonaws.com/indlay+assets/pharma_park.png"
                  alt="Pharma Park"
                  width={600}
                  height={400}
                  // layout="fill"
                  className="mt-auto h-[70%] w-full rounded-b-[20px] object-cover relative bottom-0 group-hover:scale-105 duration-300"
                  // objectFit="cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="min-w-[300px] flex-1 rounded-[20px] bg-[#FFE4DE] " onClick={() => handleClick('Food & Agro Park')}>
          <div className="flex h-full cursor-pointer flex-col group overflow-hidden">
            <p className="mx-auto mt-6 h-[27px] w-[50%] text-[24px] font-medium leading-[26px] text-[#4B0F01] text-center">
              Food and Agricultural Park
            </p>
            <Image
              src="/food_park.png"
              alt="Logo"
              width={600}
              height={400}
              className="mt-auto h-[80%] w-full rounded-b-[20px] object-cover relative bottom-0 group-hover:scale-105 duration-300"
            />
          </div>
        </div>

        {/* Card 3 */}
        <div className="flex min-w-[300px] flex-1 flex-col " >
          <div onClick={() => handleClick('Textile Park')} className="relative flex min-h-[300px] w-full cursor-pointer flex-col items-center justify-between rounded-[20px] bg-[#C8FFEE] group overflow-hidden p-4">
            <p className="mr-auto h-[54px] w-[103px] text-center text-[24px] font-medium leading-[26.88px] text-nowrap text-[#44004F]">
              Textile Park
            </p>
            <Image
              src="/collection5.png"
              alt="Logo"
              width={586}
              height={400}
              className="absolute bottom-0 h-[90%] w-full rounded-[20px] object-cover group-hover:scale-105 duration-300"
            />
          </div>

          <div className="mt-4 w-full h-full rounded-[20px] bg-[#C8F2FF]  group overflow-hidden" onClick={() => handleClick('Metals Park')}>
            <div className="relative z-10 flex h-full cursor-pointer items-start justify-between">
              <p className="h-[54px] p-4 text-nowrap w-[103px] text-[24px] font-medium leading-[26.88px] text-[#00343C]">
                Steel Park
              </p>
              <div className="h-full flex-shrink-0">
                <Image
                  src="/collection6.png"
                  alt="Logo"
                  width={192}
                  height={210}
                  className="h-full w-auto object-contain group-hover:scale-105 duration-300"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* mobile  */}
      <div className="lg:hidden block">
      <div className="mt-6 grid  grid-cols-1 ssm:grid-cols-2 w-full  gap-4 ">
        {/* card 1 */}
        <div className="relative   h-[180px] w-full overflow-hidden rounded-[20px]" onClick={() => handleClick('Manufacturing Park')}>
          <div className="relative z-10 flex h-full cursor-pointer items-center justify-between px-4">
            <p className="h-[54px] w-[86px] text-[20px] font-medium leading-[22.4px] text-[#00343C]">
              Manufacturing Park
            </p>
            <div className="flex-shrink-0">
              <Image
                src="https://fossip-restaurants-storage.s3.ap-south-1.amazonaws.com/indlay+assets/manufacturing_and_industrial_park.png"
                alt="Logo"
                width={288}
                height={357}
                className="absolute -bottom-2 right-0 h-auto"
              />
            </div>
          </div>
        </div>

        {/* card 2 */}
        <div className="relative h-[180px] w-full overflow-hidden rounded-[20px] bg-[#F9D5FF]" onClick={() => handleClick('Chemical Park')}>
          <div className="flex h-full flex-col">
            <p className="mx-auto mt-7 min-h-[54px] min-w-[86px] text-center text-[20px] font-medium leading-[22.4px] text-[#44004F]">
              Chemical Park
            </p>
            <img
           src="/chemical_park.png"
              alt="Logo"
              layout="fill"
            
              className="mt-auto object-fill min-w-full"
            />
          </div>
        </div>

        {/* card3  */}
        <div className="relative h-[180px] w-full overflow-hidden rounded-[20px] bg-[#E8DFFF]" onClick={() => handleClick('Pharma Park')}>
          <div className="flex h-full flex-col">
            <p className="mx-auto mt-7 text-center text-[20px] font-medium leading-[22.4px] text-[#44004F]">
            Pharma Industrial Park
            </p>
            <Image
              src="https://fossip-restaurants-storage.s3.ap-south-1.amazonaws.com/indlay+assets/pharma_park.png"
              alt="Logo"
              width={349}
              height={233}
              className="absolute right-0 bottom-0 h-[90%] mt-auto w-full object-cover"
            />
          </div>
        </div>

        {/* card 4 */}
        <div className="h-[180px] flex-1 rounded-[20px] bg-[#FFE4DE]" onClick={() => handleClick('Food & Agro Park')}>
          <div className="flex h-full flex-col">
            <p className="mx-auto mt-6 h-[27px] w-[172px] text-[20px] font-medium leading-[22.4px] text-[#4B0F01]">
              Food and Agricultural Park
            </p>
            <Image
              src="https://fossip-restaurants-storage.s3.ap-south-1.amazonaws.com/indlay+assets/food_agri.png"
              alt="Logo"
              width={366}
              height={248}
              className="mt-auto h-[60%] w-full rounded-b-[20px] object-cover"
            />
          </div>
        </div>

        {/* card 5 */}
        <div className="relative flex h-[200px] w-full flex-col items-center justify-between rounded-[20px] bg-[#C8FFEE] p-4" onClick={() => handleClick('Textile Park')}>
          <p className="mx-auto h-[54px] w-[103px] text-center text-[20px] font-medium leading-[22.4px] text-[#44004F]">
            Textile Park
          </p>
          <Image
            src="/collection5-mob.png"
            alt="Logo"
            width={380}
            height={300}
            className="absolute bottom-0 h-[90%] w-full rounded-[20px] object-cover"
          />
        </div>

        {/* card 6  */}
        <div className="h-[200px] w-full rounded-[20px] bg-[#C8F2FF]" onClick={() => handleClick('Metals Park')}>
          <div className="relative z-10 flex h-full items-center justify-between px-4">
            <p className="h-[54px] p-4 text-nowrap w-[103px] text-[20px] font-medium leading-[22.4px]  text-[#00343C] left-10">
              Steel Park
            </p>
            <div className="h-full flex-shrink-0">
              <Image
                src="/collection6.png"
                alt="Logo"
                width={192}
                height={290}
                className="h-full w-[100%] object-contain"
              />
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default CollectionItem;
