import Image from "next/image";
import React, { useRef, useState } from "react";
import { RxCross1 } from "react-icons/rx";
import { GoArrowRight } from 'react-icons/go';
import { FaRegMessage } from "react-icons/fa6";
import { useUserQueryContext } from "@/context/userQueryContext";
import toast from "react-hot-toast";
import { z } from "zod";
import useOutsideClick from "@/utils/useOutsideClick";

//DEFINE ZOD VALIDATION SCHEMA
const querySchema = z.object({
  queryName: z.string().min(1, { message: "Name is required" }),
  queryEmail: z.string().email({ message: "Invalid email format" }),
  queryNumber: z.string().regex(/^\d{10}$/, { message: "Phone number must be 10 digits" }),
  query: z.string().min(1, { message: "Query is required" })
});

const QueryModal = ({ visibility, setModalVisibility, modalName = "modal name", type = "contact", page = "page" }) => {
  //HOOK'S CONFIG
  const { addQuery, loading } = useUserQueryContext();

  //STATES CONFIG
  const [queryName, setQueryName] = useState('');
  const [queryEmail, setQueryEmail] = useState('');
  const [queryNumber, setQueryNumber] = useState('');
  const [query, setQuery] = useState('');
  const [formErrors, setFormErrors] = useState({});

  let modalRef = useRef(null)

  useOutsideClick(modalRef,()=>{clearAllStates(),setModalVisibility(false)})

  function clearAllStates(){
    setQueryName('')
    setQueryEmail('')
    setQueryNumber('')
    setQuery('')
    setFormErrors({})
  }

  //METHOD CONFIG
  async function handleSubmit(e) {
    e.preventDefault(); 
    e.stopPropagation(); 
    const formData = {
      queryName,
      queryEmail,
      queryNumber,
      query,
    };

    try {
      const result = querySchema.parse(formData);
      await addQuery({
        name: queryName,
        phone: queryNumber,
        email: queryEmail,
        message: query,
        type,
        page
      });
      clearAllStates()
      setModalVisibility(false);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.reduce((acc, curr) => {
          acc[curr.path[0]] = curr.message;
          return acc;
        }, {});
        setFormErrors(errors);
      }
    }
  }

  return (
    <div
      className={`bg-gray-800/50 ${visibility ? "block" : "hidden"} fixed top-0 left-0 w-screen h-screen z-[2000] p-2 sm:p-5`}
   
    >
      <div className="w-full h-full flex items-center sm:flex-none sm:grid sm:place-content-center">
        <form ref={modalRef} onSubmit={handleSubmit}  className="w-full sm:w-[400px] max-h-full h-fit overflow-x-auto bg-white rounded-xl shadow-md">
          <div className="flex justify-between items-center border-b-2 border-gray-800 p-4">
            <h1 className="text-lg font-MediumFont text-gray-800">{modalName}</h1>
            <RxCross1 onClick={() => setModalVisibility()} size={20} className="text-slate-600 cursor-pointer" />
          </div>

          <div className="p-4">
            <div className="flex flex-col gap-3">
              <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                <Image src="/DefaultDP.webp" height={20} width={20} alt="Default DP" />
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={queryName}
                  onChange={(e) => setQueryName(e.target.value)}
                  className="border-none bg-transparent outline-none"
                />
              </div>
              {formErrors.queryName && <span className="text-red-500 text-sm">{formErrors.queryName}</span>}

              <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                <Image src="/PhoneIcon.svg" height={20} width={20} alt="Phone number icon" />
                <input
                  type="text"
                  placeholder="Enter phone number"
                  value={queryNumber}
                  onChange={(e) => setQueryNumber(e.target.value)}
                  className="border-none bg-transparent outline-none"
                />
              </div>
              {formErrors.queryNumber && <span className="text-red-500 text-sm">{formErrors.queryNumber}</span>}

              <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                <Image src="/AtTheRate.svg" height={20} width={20} alt="At the rate icon" />
                <input
                  type="text"
                  placeholder="Enter your email"
                  value={queryEmail}
                  onChange={(e) => setQueryEmail(e.target.value)}
                  className="border-none bg-transparent outline-none"
                />
              </div>
              {formErrors.queryEmail && <span className="text-red-500 text-sm">{formErrors.queryEmail}</span>}

              <div className="flex h-[52px] gap-3 rounded-[50px] border-1.5 border-basic p-4">
                <FaRegMessage size={18} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Enter your Query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="border-none bg-transparent outline-none"
                />
              </div>
              {formErrors.query && <span className="text-red-500 text-sm">{formErrors.query}</span>}
            </div>

            <button type="submit" className="flex h-14 mt-5 w-full items-center justify-center gap-6 rounded-70 border border-cta-darker bg-cta-darker text-white">
              {
                loading ? <div className="w-6 h-6 rounded-full border-b-0 animate-spin border border-white"></div> :
                  <div className="flex items-center gap-3">
                    <div className="font-medium leading-[15.68px] lg:leading-[17.92px]">Submit</div>
                    <GoArrowRight className="h-6 w-6" />
                  </div>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QueryModal;
