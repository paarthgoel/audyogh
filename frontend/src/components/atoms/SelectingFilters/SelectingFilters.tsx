"use client"
import Image from 'next/image'
import React, { useState } from 'react'

interface Props {
    heading: string,
    id: string,
    options: string[],
    selectedItems: { [key: string]: string[] },
    width: string,
    selectItem: (filterSection: string, item: string) => void,
    clearAll: (filterSection: string) => void,
    applyFilter: (filterSection: string) => void,
    onClose: () => void

}

const SelectingFilters = (data: Props) => {

    const [searchFilter, setSearchFilter] = useState<string>('')
    const [filteredData, setFilteredData] = useState<string[]>(data?.options)
    const mainClass = `absolute top-full right-0 bg-white px-4 z-200 lg:w-[${data?.width}] w-[350px] rounded-3xl border border-basic`


    const handleSearch = (value: string) => {
        setSearchFilter(value)
        const filteredData = data?.options.filter((item) => item.toLowerCase().includes(value.toLowerCase()))
        setFilteredData(filteredData)
    }

    return (
        <div className={mainClass}
            style={{ boxShadow: "0px 0px 30px rgba(0, 0, 0, 0.04)" }}
        >
            <div className='h-[52px] border-b  w-full border-basic flex justify-between items-center font-medium text-base leading-[17.92px]'>
                <div>Filter by {data?.heading}</div>
                <div onClick={data?.onClose}>
                    <Image src={"/close.svg"} alt='Close Button' height={20} width={20} />
                </div>
            </div>


            <div className="border-1.5 flex h-[52px] gap-3 rounded-[50px] border-basic p-4 my-3">
                <Image
                    src="/SearchIcon.svg"
                    height={20}
                    width={20}
                    alt="At the rate icon"
                />
                <input
                    type="text"
                    placeholder="Search..."
                    value={searchFilter}
                    onChange={(e) => {
                        handleSearch(e.target.value);
                    }}
                    className="border-none bg-transparent outline-none"
                />
            </div>

            <div className='flex flex-col w-full gap-3  mb-2'>
                <div className='flex flex-wrap gap-3'>
                    {filteredData?.map((item) => (
                        <label
                            key={item}
                            className="flex items-center cursor-pointer justify-center gap-2"
                        >
                            <span
                                onClick={() => data?.selectItem(data?.heading, item)}
                                className="h-5 w-5 p-[2.5px]"
                            >
                                <input type="checkbox" className="h-[15px] w-[15px] border-[1.5px] border-white border-opacity-25" id={data?.id} checked={data?.selectedItems?.[data?.heading] && data?.selectedItems?.[data?.heading].includes(item)} />
                            </span>
                            {item}
                        </label>
                    ))}
                </div>
                <div className='flex h-[34px] justify-end'>
                    <button className='rounded-70 w-[82px] font-normal text-base leading-[17.92px] flex justify-center items-center text-light-gray' onClick={() => data?.clearAll(data?.heading)}>
                        <span>Clear All</span>
                    </button>
                    <button className='rounded-70 w-[82px] font-medium text-base leading-[17.92px] flex justify-center items-center text-cta-darker' onClick={() => data?.applyFilter(data?.heading)}>
                        <span>Select</span>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SelectingFilters