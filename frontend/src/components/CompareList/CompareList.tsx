import Image from "next/image";
import Link from "next/link";
import React, { useContext } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { IoMdAdd } from "react-icons/io";
import OverLay from "../atoms/OverLay";
import { AppContext } from "@/context";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/navigation";

interface props {
  onClose: () => void;
}
const CompareList = (data: props) => {
  const { compareListData, removeFromCompareListData, setIndividualProperty } = useContext(AppContext)
  const router = useRouter();


  const handleAddMore = () => {
    data?.onClose();
    router.push(ROUTES.LISTING)
  }

  const handleShowIndividualProperty = (id: string) => {
    const property = compareListData?.find((data: any) => data?.id === id);
    data?.onClose();
    setIndividualProperty(property)
    router.push(ROUTES.PROPERTY)
  }
  return (
    <OverLay onClose={data?.onClose}>

      <div className="absolute right-0 top-0 z-1000 h-screen lg:w-[440px] w-[330px] bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-full">
          <div className="flex h-[56px] items-center border-b border-basic p-5 text-base font-medium leading-[17.92px]">
            Compare List
          </div>
          <div className="scrollbar-hidden flex h-full flex-col gap-3 overflow-auto p-5">
            {compareListData?.length > 0 && compareListData?.map((data: any, index: any) => {
              return <ComparableItem id={data?._id} name={data?.title} image={data?.mainImage} address={data?.address} key={index} removeFromCompareListData={removeFromCompareListData} handleShowIndividualProperty={handleShowIndividualProperty} />
            })}


          </div>
          <div className="sticky bottom-0 flex h-[72px] w-full items-center justify-end border-t border-basic bg-white">
            <div className="flex h-9 justify-end gap-3 pr-5">
              <button className="flex flex-1 items-center justify-center gap-3 rounded-70  border px-3 py-2 border-basic bg-basic" onClick={() => handleAddMore()}>
                <p className="text-sm leading-[15.68xp]">Add more</p>
                <IoMdAdd className="h-5 w-5 hidden lg:block" />
              </button>
              <Link href="/compare" onClick={data?.onClose}>
                <button className="flex flex-1 items-center justify-center gap-3 rounded-70 border text-white border-cta bg-cta  px-3 py-2">
                  <p className="whitespace-nowrap text-sm leading-[15.68xp]">
                    Compare the properites
                  </p>
                  <GoArrowUpRight className="h-5 w-5 hidden lg:block" />
                </button>
              </Link>

            </div>
          </div>

          <div className='absolute left-[-60px] bg-cta top-1/2 h-12 w-12 rounded-full flex justify-center items-center text-white cursor-pointer' style={{
            boxShadow: "0px 0 30px rgba(2, 45, 66, 0.75)",
          }} onClick={data?.onClose}>
            <Image src="/close.svg" height={24} width={24} alt='Arrow-left' className='text-white' />
          </div>
        </div>
      </div>
    </OverLay>

  );
};

const ComparableItem = ({ id, name, address, image, removeFromCompareListData, handleShowIndividualProperty }: {
  id: string,
  name: string,
  address: string,
  image: string,
  removeFromCompareListData: (id: string) => void
  handleShowIndividualProperty: (id: string) => void
}) => {
  return (
    <div className="flex min-h-[90.68px] h-max w-full flex-row rounded-2xl border border-basic cursor-pointer" onClick={() => handleShowIndividualProperty(id)}>
      <div className="relative min-w-[100px]">
        <Image
          src={image}
          fill
          alt="Photo"
          className="rounded-l-2xl object-cover"
        />
      </div>
      <div className="flex w-full items-center justify-center lg:px-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex h-full  w-full items-center justify-between p-3">
          <div className="flex h-full flex-col justify-center gap-2 ">
            <div className="lg:text-xl font-medium lg:leading-[22.4px] text-sm leading-[15.68px]">
              {name}
            </div>
            <div className="font-normal lg:leading-[15.68px] text-light-gray lg:text-sm text-xs leading-[13.44px]">
              {address}
            </div>
          </div>
          <Image src={"/Bin.svg"} height={24} width={24} alt="Photo" onClick={() => removeFromCompareListData(id)} className="cursor-pointer" />
        </div>
      </div>
    </div>
  );
};

export default CompareList;
