import React, { useState } from 'react';
import { FaMinus } from 'react-icons/fa';
import { FiPhoneCall } from 'react-icons/fi';
import { GoArrowRight } from 'react-icons/go';
import { IoMdAdd } from 'react-icons/io';
import { UseAppContext } from "../../context/index";
import toast from 'react-hot-toast';
import Image from 'next/image';
import { z } from "zod";

// Define validation schema
const formSchema = z.object({
    queryName: z.string().min(3, "Name must be at least 3 characters"),
    queryNumber: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
    queryEmail: z.string().email("Invalid email format"),
});

const GetInTouchModal = ({ topValue = "top-[120px]", setBookAVisitModalVisibility = () => {}, propertyDetail = {} }) => {
    const { addToCompareListData, removeFromCompareListData, isInCompareList } = UseAppContext();

    const [queryName, setQueryName] = useState('');
    const [queryNumber, setQueryNumber] = useState('');
    const [queryEmail, setQueryEmail] = useState('');
    const [errors, setErrors] = useState({});

    const handleRemovalFromCompareList = () => {
        if (propertyDetail?._id) {
            removeFromCompareListData(propertyDetail?._id);
            toast.success("Property removed from compare list");
        }
    };

    const handleAddToCompareList = () => {
        if (propertyDetail) {
            addToCompareListData(propertyDetail);
            toast.success("Property added to compare list");
        }
    };

    // Form submission with validation
    const handleSubmit = () => {
        const result = formSchema.safeParse({ queryName, queryNumber, queryEmail });

        if (!result.success) {
            const formattedErrors = result.error.format();
            setErrors({
                queryName: formattedErrors.queryName?._errors[0] || '',
                queryNumber: formattedErrors.queryNumber?._errors[0] || '',
                queryEmail: formattedErrors.queryEmail?._errors[0] || '',
            });
            return;
        }

        setErrors({});
        toast.success("Query submitted successfully!");
        console.log("Form Submitted:", { queryName, queryNumber, queryEmail });
    };

    return (
        <div>
            <div className={`sticky ${topValue} flex h-max min-w-[350px] flex-col gap-5 rounded-2xl border border-basic px-4 py-5 lg:w-[350px] bg-white`}>
                <div className="flex h-9 gap-3">
                    {isInCompareList(propertyDetail?._id) ? (
                        <button className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
                            onClick={handleRemovalFromCompareList}>
                            <FaMinus className="h-5 w-5" />
                            <p className="text-sm">Remove</p>
                        </button>
                    ) : (
                        <button className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-cta bg-cta py-2 text-secondary"
                            onClick={handleAddToCompareList}>
                            <IoMdAdd className="h-5 w-5" />
                            <p className="text-sm">Compare</p>
                        </button>
                    )}

                    <button onClick={setBookAVisitModalVisibility}
                        className="flex flex-1 items-center justify-center gap-3 rounded-70 border border-basic bg-basic px-3 py-2 cursor-pointer">
                        <FiPhoneCall className="h-5 w-5" />
                        <p className="whitespace-nowrap text-sm">Book a visit</p>
                    </button>
                </div>

                <div className="w-full border border-basic"></div>

                <div className="flex flex-col gap-4">
                    <div className="text-xl font-medium leading-[22.4px]">Get in touch</div>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col">
                            <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                <Image src="/DefaultDP.webp" height={20} width={20} alt="Default DP" />
                                <input
                                    type="text"
                                    placeholder="Enter your name"
                                    value={queryName}
                                    onChange={(e) => setQueryName(e.target.value)}
                                    className="border-none bg-transparent outline-none w-full"
                                />
                            </div>
                            {errors.queryName && <p className="text-red-500 text-sm">{errors.queryName}</p>}
                        </div>

                        <div className="flex flex-col">
                            <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                <Image src="/PhoneIcon.svg" height={20} width={20} alt="Phone number icon" />
                                <input
                                    type="text"
                                    placeholder="Enter phone number"
                                    value={queryNumber}
                                    onChange={(e) => setQueryNumber(e.target.value)}
                                    className="border-none bg-transparent outline-none w-full"
                                />
                            </div>
                            {errors.queryNumber && <p className="text-red-500 text-sm">{errors.queryNumber}</p>}
                        </div>

                        <div className="flex flex-col">
                            <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                                <Image src="/AtTheRate.svg" height={20} width={20} alt="At the rate icon" />
                                <input
                                    type="text"
                                    placeholder="Enter your email"
                                    value={queryEmail}
                                    onChange={(e) => setQueryEmail(e.target.value)}
                                    className="border-none bg-transparent outline-none w-full"
                                />
                            </div>
                            {errors.queryEmail && <p className="text-red-500 text-sm">{errors.queryEmail}</p>}
                        </div>
                    </div>

                    <button onClick={handleSubmit}
                        className="flex h-14 w-full items-center justify-center gap-6 rounded-70 border border-cta-darker bg-cta-darker text-white">
                        <div className="font-medium leading-[15.68px] lg:leading-[17.92px]">Submit</div>
                        <GoArrowRight className="h-6 w-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GetInTouchModal;
