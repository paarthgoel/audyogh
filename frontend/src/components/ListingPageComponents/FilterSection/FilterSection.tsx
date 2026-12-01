import { useEffect, useState, useRef } from "react";
import { FiSearch } from "react-icons/fi";
import { usePropertyFilterOptionContext } from "@/context/FilterOptionContext";
import useOutsideClick from "@/utils/useOutsideClick";
import { Range } from "react-range";
import { useMemo } from "react";
import { lowerCaseWordsWithGap } from "@/utils/stringFunctions";
import { resaleFilters } from "@/testdata/filters-data";
import { IoIosArrowDown } from "react-icons/io";


type props = {
    height: string;
    handleApplyFilters: (filters: any, rangeValues: any) => void;
    initialRangeValues: { [key: string]: number[] };
    initialSelectedCategoryWithFilters: { [key: string]: string[] };
    type: string;
};

const FilterSection = ({ height, handleApplyFilters, initialRangeValues, initialSelectedCategoryWithFilters, type = "industrial-park" }: props) => {
    const { structureFilters, fetchStructureFilters } = usePropertyFilterOptionContext();

    const [filterData, setFilterData] = useState<{
        [key: string]: { type: string; options: string[] | number[] };
    }>({});
    const [openedSectionList, setOpenedSectionList] = useState<string[]>([]);
    const [showMore, setShowMore] = useState<{ [key: string]: boolean }>({});
    const [isMobileView, setIsMobileView] = useState(false);
    const [selectExtraFilters, setSelectExtraFilters] = useState<{ [key: string]: string[] }>({});
    const [showMoreOptions, setShowMoreOptions] = useState<{ [key: string]: boolean }>({});
    const [rangeValues, setRangeValues] = useState<{ [key: string]: number[] }>({});
    const [selectedCategoryWithFilters, setSelectedCategoryWithFilters] = useState<{ [key: string]: string[] }>({});
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedItem, setSelectedItem] = useState<any>()

    const extraFilterRef = useRef<HTMLDivElement>(null);
    useOutsideClick(extraFilterRef, () => setShowMoreOptions({}));

    console.log("initialRangeValues>>>", initialRangeValues, rangeValues)

    useEffect(() => {
        if (type === "resale") {
            setFilterData(resaleFilters);
        } else {
            (async () => {
                const data = await fetchStructureFilters();
                console.log('data>>>>>>>>>>>>>>', data, structureFilters)
                setFilterData({
                    ...structureFilters,
                    ...data,
                });
            })();
        }
    }, []);

    useEffect(() => {
        setRangeValues(initialRangeValues);
        setOpenedSectionList([...Object.keys(initialRangeValues), ...Object.keys(initialSelectedCategoryWithFilters)]);
        setSelectedCategoryWithFilters(initialSelectedCategoryWithFilters);

        const updateView = () => {
            setIsMobileView(window.innerWidth <= 768);
        };
        updateView();
        window.addEventListener("resize", updateView);
        return () => window.removeEventListener("resize", updateView);
    }, []);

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
            }));
        }
    };

    // const toggleShowMore = (filterSection: string) => {
    //     setShowMore((prev) => ({
    //         ...prev,
    //         [filterSection]: !prev[filterSection],
    //     }));
    // };

    const handleResetFilters = () => {
        setSelectedCategoryWithFilters({});
        setRangeValues({ ...{} }); // Creates a new reference
        handleApplyFilters({}, {});
    };

    const applyFilters = () => {
        handleApplyFilters(selectedCategoryWithFilters, rangeValues);
    };

    // console.log("selectedCategoryWithFilters", selectedCategoryWithFilters);

    const filteredFilterData = useMemo(() => {
        return Object.keys(filterData).reduce((acc, section) => {
            const { type, options } = filterData[section];
            if (type === "range") {
                acc[section] = filterData[section];
            } else if (
                options.some((option) =>
                    String(option).toLowerCase().includes(searchTerm.toLowerCase())
                )
            ) {
                acc[section] = filterData[section];
            }
            return acc;
        }, {} as typeof filterData);
    }, [filterData, searchTerm]);


    useEffect(() => {
        const sectionsWithExactMatches = Object.keys(filteredFilterData).filter((section) => {
            const { options } = filteredFilterData[section];
            return options.some((option) => String(option).toLowerCase() === searchTerm.toLowerCase());
        });

        setOpenedSectionList((prev) =>
            [...new Set([...prev, "Selected Items", ...sectionsWithExactMatches])]
        );
    }, [searchTerm, filteredFilterData]);


    useEffect(() => {
        const sectionsWithExactMatches = Object.keys(filteredFilterData).filter((section) => {
            const { options } = filteredFilterData[section];
            return options.some((option) => String(option).toLowerCase() === searchTerm.toLowerCase());
        });
        setOpenedSectionList((prev) => [...new Set([...prev, "Selected Items", ...sectionsWithExactMatches])]);
    }, [searchTerm, filteredFilterData]);

    const handleEnterKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            const matchingSection = Object.keys(filteredFilterData).find((section) => {
                const { options } = filteredFilterData[section];
                return options.some((option) => String(option).toLowerCase() === searchTerm.toLowerCase());
            });

            if (matchingSection) {
                const { options } = filteredFilterData[matchingSection];
                const matchedOption = options.find(
                    (option) => String(option).toLowerCase() === searchTerm.toLowerCase()
                );

                if (matchedOption) {
                    handleFilter(matchingSection, String(matchedOption));
                    setSearchTerm("");
                }
            }
        }
    };

    const toggleDropdown = (index: any) => {
        setSelectedItem((prevIndex: any) => (prevIndex === index ? null : index)); // Toggle dropdown
    };



    return (
        <div
            className="flex flex-col bg-[#FBFBFB] h-[calc(100vh-120px)] overscroll-contain relative"
        // style={{ height: `${height}` }}
        >
            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto  pb-4 custom-scrollbar">
                <div style={{ scrollbarWidth: 'none' }} className="h-full pr-3 pl-5 lg:pl-0">
                    <div className="flex items-center justify-between flex-col py-4 gap-3">
                        <p className="text-[22px] font-extrabold font-banana leading-[24px] mr-auto text-primary_color">
                            Filters
                        </p>
                        <div className="flex items-center bg-gray-100 h-8 px-4 py-6 border rounded-xl w-full max-w-md">
                            <FiSearch className="text-gray-500 mr-2" size={15} />
                            <input
                                type="text"
                                placeholder="Search by Filter..."
                                className="bg-transparent outline-none w-full text-gray-700 text-[14px]"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleEnterKey}
                            />
                        </div>
                    </div>

                    {Object.values(selectedCategoryWithFilters).flat().length > 0 && (
                        <div className="mb-2 border-gray-200 border-b pb-2">
                            <h3 className="text-sm font-normal mb-2">Selected Items</h3>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(selectedCategoryWithFilters).map(([filterType, filters]) =>
                                    filters.map((filter, index) => (
                                        <div
                                            key={`${filterType}-${filter}-${index}`}
                                            className="flex items-center gap-2 bg-primary text-white px-3 py-1 rounded-full text-xs"
                                        >
                                            <span>{filter}</span>
                                            <button
                                                className="text-xs"
                                                onClick={() => handleFilter(filterType, filter)}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-4 capitalize">
                        {Object.keys(filteredFilterData)?.map((filterSection, index) => {
                            const { type, options } = filteredFilterData[filterSection];
                            return (
                                <div className="relative" key={filterSection}>
                                    <div
                                        className={`text-sm font-banana  flex text-gray-700 font-extralight justify-between cursor-pointer h-10 items-center ${type === 'range' ? 'rounded-t-xl' : 'rounded-xl'}  px-4 py-6 bg-[#f0f2fa]`}
                                        onClick={() => {
                                            handleSectionDropdown(filterSection);
                                            toggleDropdown(index);
                                        }}
                                    >
                                        {lowerCaseWordsWithGap(filterSection)}
                                        {
                                            type !== 'range' && <IoIosArrowDown
                                                size={20}
                                                className={`${selectedItem === index ? 'rotate-180' : ''
                                                    } duration-300`}
                                            />
                                        }
                                    </div>


                                    {(selectedItem === index || type === 'range') && (
                                        <div style={{ scrollbarWidth: 'none' }} className={`${type === "range" ? 'relative h-fit' : 'absolute px-1 z-50 max-h-[340px] overflow-y-auto'} w-full left-0   `}>
                                            <div className={`flex flex-wrap gap-2 ${type === 'range' ? 'bg-[#f0f2fa] rounded-b-xl' : 'bg-white rounded-xl'} shadow-sm min-h-fit p-3  transition-all duration-200 ease-out`}>
                                                {type === "range" ? (
                                                    <div className="flex flex-col w-full m-2">
                                                        <Range
                                                            step={1}
                                                            min={0}
                                                            max={50}
                                                            values={rangeValues[filterSection] || [0, 0]} // Make sure the left value is always 0
                                                            onChange={(values) => {
                                                                setRangeValues((prev) => ({
                                                                    ...prev,
                                                                    // Lock the left value at 0, allow the right value to change
                                                                    [filterSection]: [0, Math.min(values[1], 50)], // Ensure the right value doesn't exceed max (50)
                                                                }));
                                                            }}
                                                            renderTrack={({ props, children }) => (
                                                                <div
                                                                    {...props}
                                                                    className="h-2 bg-gray-300 rounded-full"
                                                                    style={{
                                                                        height: "4px",
                                                                        background: `linear-gradient(to right, 
                                                                        #FF5722 ${(rangeValues[filterSection]?.[0] ?? 0) / 50 * 100}%, 
                                                                        #FF5722 ${(rangeValues[filterSection]?.[1] ?? 0) / 50 * 100}%, 
                                                                        #e0e0e0 ${(rangeValues[filterSection]?.[1] ?? 0) / 50 * 100}%)`,
                                                                    }}
                                                                >
                                                                    {children}
                                                                </div>
                                                            )}
                                                            renderThumb={({ props }) => (
                                                                <div
                                                                    {...props}
                                                                    className="h-4 w-4 rounded-full bg-primary border border-gray-400"
                                                                />
                                                            )}
                                                        />
                                                        <div className="flex justify-between text-xs mt-2">
                                                            <span>0 kms</span> {/* Left point is always 0 */}
                                                            <span>{rangeValues[filterSection]?.[1] || 50} kms</span> {/* Right point can change */}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    options?.map((element, index) => {
                                                        const isExactMatch =
                                                            String(element).toLowerCase() === searchTerm.toLowerCase();
                                                        return (
                                                            <button
                                                                key={index}
                                                                onClick={() => handleFilter(filterSection, String(element))}
                                                                className={`${Object.values(selectedCategoryWithFilters)
                                                                    .flat()
                                                                    .includes(String(element))
                                                                    ? "bg-primary text-white"
                                                                    : "border-basic"
                                                                    } ${isExactMatch ? "bg-black text-white" : ""
                                                                    } border border-basic px-3 py-1 rounded-70 text-[14px] font-banana text-gray-600 hover:bg-primary duration-300 hover:text-white`}
                                                            >
                                                                {element}
                                                            </button>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Fixed Bottom Buttons */}
            <div className="sticky bottom-0 w-full py-5 bg-white border-t border-gray-200 z-[100] shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex justify-between gap-3 px-2">
                    <button
                        className="bg-primary_color text-white font-normal text-[14px] leading-[15px] px-4 py-3 rounded-xl w-[134px] hover:opacity-90 transition-opacity"
                        onClick={() => applyFilters()}
                    >
                        Apply
                    </button>
                    <button
                        className="bg-gray-200 font-normal text-[14px] leading-[15px] px-4 py-3 rounded-xl w-[134px] hover:bg-gray-300 transition-colors"
                        onClick={() => handleResetFilters()}
                    >
                        Reset filters
                    </button>
                </div>
            </div>
        </div>
    );
};




export default FilterSection;
