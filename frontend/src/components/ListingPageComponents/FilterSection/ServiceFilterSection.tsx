import SelectingFilters from '@/components/atoms/SelectingFilters/SelectingFilters';
import { capitalizeWords } from '@/utils/stringFunctions';
import useOutsideClick from '@/utils/useOutsideClick';
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';

const categories = [
    "Category 1",
    "Category 2",
    "Category 3",
    "Category 4",
    "Category 5",
    "Category 6",
    "Category 7",
];

interface props {
    height: string,
    handleApplyFilters: (textFilters: {
        [key: string]: string[]
    }) => void,
    initialSelectedCategoryWithFilters: { [key: string]: string[] }
    FilterDataList: {
        [key: string]: {
            type: string;
            options: string[] | number[];
        };
    }



}

const ServiceFilterSection = ({ height, handleApplyFilters, initialSelectedCategoryWithFilters, FilterDataList }: props) => {
    // const { structureFilters, fetchStructureFilters } = usePropertyFilterOptionContext()

    const extraFilterRef = useRef<HTMLDivElement>(null);

    useOutsideClick(extraFilterRef, () => setShowMoreOptions({}))


    const [filterData, setFilterData] = useState<{
        [key: string]: { type: string; options: string[] | number[] };
    }>({});


    const [openedSectionList, setOpenedSectionList] = useState<string[]>([]);
    const [showMore, setShowMore] = useState<{ [key: string]: boolean }>({});
    const [isMobileView, setIsMobileView] = useState(false);
    const [selectExtraFilters, setSelectExtraFilters] = useState<{ [key: string]: string[] }>({});
    const [showMoreOptions, setShowMoreOptions] = useState<{ [key: string]: boolean }>({});
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    const [selectedCategoryWithFilters, setSelectedCategoryWithFilters] = useState<{ [key: string]: string[] }>({});


    // useEffect(() => {
    //     (async () => {
    //         const data = await fetchStructureFilters();
    //         setFilterData({
    //             ...structureFilters,
    //             ...data
    //         });

    //     })()
    // }, [])




    useEffect(() => {
        setFilterData(FilterDataList);

        setOpenedSectionList(Object.keys(initialSelectedCategoryWithFilters));
        setSelectedCategoryWithFilters(initialSelectedCategoryWithFilters);

        const updateView = () => {
            setIsMobileView(window.innerWidth <= 768);
        };
        updateView();
        window.addEventListener("resize", updateView);
        return () => window.removeEventListener("resize", updateView);
    }, [initialSelectedCategoryWithFilters]);

    const handleSectionDropdown = (section: string) => {
        if (openedSectionList.includes(section)) {
            setOpenedSectionList(openedSectionList.filter((item) => item !== section));
        } else {
            setOpenedSectionList([...openedSectionList, section]);
        }
    };

    const handleFilter = (filterType: string, filter: string | number) => {
        const filterStr = String(filter);
        if (Object.values(selectedCategoryWithFilters).flat().includes(filterStr)) {
            setSelectedCategoryWithFilters((prev) => ({
                ...prev,
                [filterType]: (prev[filterType] || []).filter((item) => item !== filterStr),
            }));
        } else {
            setSelectedCategoryWithFilters((prev) => ({
                ...prev,
                [filterType]: [...(prev[filterType] || []), filterStr],
            }))
        }
    };

    const toggleShowMore = (filterSection: string) => {
        setShowMore((prev) => ({
            ...prev,
            [filterSection]: !prev[filterSection],
        }));
    };

    const handleShowMoreOptions = (filterSection: string) => {
        console.log("the filte sectin is ", filterSection)
        setShowMoreOptions({
            [filterSection]: !showMoreOptions[filterSection]
        }
        );

    }


    const clearAllExtraFilters = (filterSection: string) => {
        // setSelectExtraFilters({});
        setSelectExtraFilters((prev) => ({
            ...prev,
            [filterSection]: []
        }))
        setShowMoreOptions({});
    };

    const handleSelectExtraFilter = (filterSection: string, category: string) => {
        setSelectExtraFilters((prev) => ({
            ...prev,
            [filterSection]: [...(prev[filterSection] || []), category]
        }));
    };

    const applyAllExtraFilters = (filterSection: string) => {
        setSelectedCategoryWithFilters((prev) => ({
            ...prev,
            [filterSection]: [...(prev[filterSection] || []), ...(selectExtraFilters[filterSection] || [])]
        }))
        setShowMoreOptions({});
    };

    const handleResetFilters = () => {
        setSelectedCategoryWithFilters({});
        handleApplyFilters({});
    }



    const applyFilters = () => {
        handleApplyFilters(selectedCategoryWithFilters);
    }




    return (
        <div
            className="flex flex-col justify-between bg-[#FBFBFB] overflow-y-auto scrollbar-hidden px-5 lg:px-0"
            style={{
                height: `${height}`,
            }}
        >
            <div className="flex flex-col overflow-y-auto scrollbar-hidden">
                {Object.keys(filterData)?.map((filterSection) => {
                    const { type, options } = filterData[filterSection];
                    const pendingOptions = options?.slice(5, -1) as string[];


                    return (
                        <div key={filterSection}>
                            <div
                                className="text-sm font-normal leading-[15.68px] flex justify-between cursor-pointer h-10 items-center"
                                onClick={() => handleSectionDropdown(filterSection)}
                            >
                                {capitalizeWords(filterSection)}
                                <Image
                                    src="/Arrow-down-simple.svg"
                                    alt="Arrow down"
                                    height={16}
                                    width={16}
                                />
                            </div>
                            {openedSectionList.includes(filterSection) && (
                                <div className="relative flex flex-wrap gap-2 mb-3 ">
                                    {(showMore[filterSection] ? options : options.slice(0, 5))?.map((element, index) => {
                                        if (typeof element === 'string') {
                                            return <button
                                                key={index}
                                                onClick={() => handleFilter(filterSection, element)}
                                                className={`${Object.values(selectedCategoryWithFilters).flat().includes(element) ? "bg-primary text-white"
                                                    : "border-basic"
                                                    } border border-basic px-3 py-1 rounded-70 text-xs font-normal`}
                                            >
                                                {element}
                                            </button>
                                        }
                                    })}
                                    {isMobileView && options.length > 5 && (
                                        <button
                                            onClick={() => toggleShowMore(filterSection)}
                                            className="text-[#9B9EA6] px-3 py-1 rounded-70 text-[12px] leading-[13px] font-normal"
                                        >
                                            {showMore[filterSection] ? "- Show less" : "+ Show more"}
                                        </button>
                                    )}

                                    {!isMobileView && options.length > 5 && (
                                        !showMoreOptions[filterSection] ? <button
                                            className="text-[#9B9EA6] px-3 py-1 rounded-70 text-[12px] leading-[13px] font-normal"
                                        >
                                            <span onClick={() => handleShowMoreOptions(filterSection)}>{"+ Show more"}</span>
                                        </button> : <button
                                            className="text-[#9B9EA6] px-3 py-1 rounded-70 text-[12px] leading-[13px] font-normal"
                                        >
                                            {"- Show less"}
                                        </button>

                                    )}
                                    {showMoreOptions[filterSection] && (
                                        <div className="fixed top-64 left-60  z-1000 w-[420px]" ref={extraFilterRef}>
                                            <SelectingFilters
                                                heading={filterSection}
                                                id="categories"
                                                width="420px"
                                                options={pendingOptions}
                                                selectedItems={selectExtraFilters}
                                                selectItem={handleSelectExtraFilter}
                                                clearAll={clearAllExtraFilters}
                                                applyFilter={applyAllExtraFilters}
                                                onClose={() => setIsCategoryDropdownOpen(false)}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>



            <div className="sticky bottom-0 w-full min-h-[68px] bg-white flex justify-center gap-3 items-center">
                <button
                    className="bg-gray-200 font-normal text-[14px] leading-[15px] px-4 py-2 rounded-70 w-[134px]"
                    onClick={() => handleResetFilters()}
                >
                    Reset filters
                </button>
                <button className="bg-[#074A6A] text-white font-normal text-[14px] leading-[15px] px-4 py-2 rounded-70 w-[134px]" onClick={() => applyFilters()}>
                    Apply
                </button>
            </div>
        </div>
    )
}

export default ServiceFilterSection