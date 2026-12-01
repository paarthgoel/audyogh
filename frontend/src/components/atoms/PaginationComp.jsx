"use client";

import React from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import {
  MdIosShare,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineChevronLeft,
  MdOutlineChevronRight,
} from "react-icons/md";


const PaginationComp = ({
  currentPage,
  totalPages,
  onPageChange,
  border = "",
}) => {
  const MAX_VISIBLE_PAGES = 2;

  const getPageNumbers = () => {
    const pageNumbers = [];
    const startPage = Math.max(
      2,
      currentPage - Math.floor(MAX_VISIBLE_PAGES / 2)
    );
    const endPage = Math.min(totalPages - 1, startPage + MAX_VISIBLE_PAGES - 1);

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return pageNumbers;
  };

  const RoundedWhiteBackgroundContainer = ({
    item,
    isActive = false,
    onClick = () => {},
    containerStyle = "rounded-full",
    visible = true,
  }) => {
    return (
      <div className={`${visible}`}>
        <div
          onClick={() => onClick()}
          className={`font-ClashGroteskRegular font-medium  w-[32px] h-[32px] ${containerStyle} ${border} text-[14px] ${
            isActive
              ? "bg-pink_color-900 text-white bg-primary_color"
              : "text-purple_color-1000"
          } grid place-content-center cursor-pointer`}
        >
          {item}
        </div>
      </div>
    );
  };

  return (
    <div className="flex items-center space-x-2 p-4  rounded-lg">
      <RoundedWhiteBackgroundContainer
        onClick={() =>
          currentPage > 1 ? onPageChange(currentPage - 1) : onPageChange(1)
        }
        disabled={currentPage === totalPages}
        item={
          <IoIosArrowBack/>
        }
      />

      <RoundedWhiteBackgroundContainer
        onClick={() => onPageChange(1)}
        isActive={currentPage === 1}
        item={1}
      />

      {currentPage > MAX_VISIBLE_PAGES && (
        <RoundedWhiteBackgroundContainer
          containerStyle="rounded-md"
          item={"..."}
        />
      )}

      {getPageNumbers().map((number, index) => (
        <RoundedWhiteBackgroundContainer
          key={index}
          onClick={() => onPageChange(number)}
          isActive={currentPage === number}
          item={number}
        />
      ))}

      {currentPage < totalPages - MAX_VISIBLE_PAGES + 1 && (
        <RoundedWhiteBackgroundContainer
          containerStyle="rounded-md"
          item={"..."}
        />
      )}

      {totalPages > 1 && (
        <RoundedWhiteBackgroundContainer
          onClick={() => onPageChange(totalPages)}
          isActive={currentPage === totalPages}
          item={totalPages}
        />
      )}

      <RoundedWhiteBackgroundContainer
        onClick={() =>
          currentPage == totalPages
            ? onPageChange(totalPages)
            : onPageChange(currentPage + 1)
        }
        disabled={currentPage === totalPages}
        item={
          <IoIosArrowForward />
        }
      />
    </div>
  );
};

export default PaginationComp;
