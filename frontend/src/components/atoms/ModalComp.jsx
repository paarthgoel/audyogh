import React from "react";
import { RxCross1 } from "react-icons/rx";

const ModalComp = ({
  children,
  visibility,
  setModalVisibility,
  modalName = "modal name",
}) => {
  return (
    <div
      className={`bg-gray-800/50 ${visibility ? "block" : "hidden"
        }  fixed top-0 left-0 w-screen h-screen z-[2000] p-2 sm:p-5`}
      onClick={(e) => setModalVisibility()}
    >
      <div className="w-full h-full grid  sm:place-content-center">
        <div onClick={(e) => e.stopPropagation()} className="min-w-full sm:w-[400px] h-full  sm:max-h-full sm:h-fit overflow-x-auto  bg-white rounded-xl shadow-md">
          <div className="flex justify-between items-center border-b-2 border-gray-800 p-4">
            <h1 className={"text-lg font-MediumFont  text-gray-800"}>
              {modalName}
            </h1>
            <RxCross1
              onClick={() => setModalVisibility()}
              size={20}
              className="text-slate-600 cursor-pointer"
            />
          </div>
          <div className="p-4">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default ModalComp;
