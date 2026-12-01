"use client";

import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@nextui-org/react";
import { ChevronDownIcon } from "../Table/Table";

const DropdownComp = ({ dropdownName = "Name" }) => {
  return (
    <div className="w-full"> {/* Ensure parent wrapper has full width */}
      <Dropdown>
        <DropdownTrigger>
          <Button
            endContent={<ChevronDownIcon className="text-small" />}
            variant="flat"
            className="w-full" // Button takes full width
          >
            {dropdownName}
          </Button>
        </DropdownTrigger>
        <DropdownMenu
          disallowEmptySelection
          aria-label="Table Columns"
          closeOnSelect={false}
          selectedKeys={[]} // Pass the selected state
          selectionMode="single"
          onSelectionChange={(e) => {}}
          className="w-full" // Dropdown menu takes full width
        >
          {[1, 1].map((item, index) => (
            <DropdownItem
              key={index}
              className="capitalize"
              textValue={"anish"} // Add text value for accessibility
            >
              Anish
            </DropdownItem>
          ))}
        </DropdownMenu>
      </Dropdown>
    </div>
  );
};

export default DropdownComp;
