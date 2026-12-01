"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Button,
  DropdownTrigger,
  Dropdown,
  DropdownMenu,
  DropdownItem,
  Chip,
  Pagination,
} from "@nextui-org/react";
import Image from "next/image";
import Cookies from "js-cookie";
import { removeHtmlTagFromContent } from "@/utils/stringFunctions";
import useOutsideClick from "@/utils/useOutsideClick";
import { useResellPropertyContext } from "@/context/ResellPropertyContext";
export function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}


export const PlusIcon = ({ size = 24, width, height, ...props }) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height={size || height}
      role="presentation"
      viewBox="0 0 24 24"
      width={size || width}
      {...props}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
      >
        <path d="M6 12h12" />
        <path d="M12 18V6" />
      </g>
    </svg>
  );
};

export const VerticalDotsIcon = ({ size = 24, width, height, ...props }) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height={size || height}
      role="presentation"
      viewBox="0 0 24 24"
      width={size || width}
      {...props}
    >
      <path
        d="M12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 12c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
        fill="currentColor"
      />
    </svg>
  );
};

export const SearchIcon = (props) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...props}
    >
      <path
        d="M11.5 21C16.7467 21 21 16.7467 21 11.5C21 6.25329 16.7467 2 11.5 2C6.25329 2 2 6.25329 2 11.5C2 16.7467 6.25329 21 11.5 21Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M22 22L20 20"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
};

export const ChevronDownIcon = ({ strokeWidth = 1.5, ...otherProps }) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...otherProps}
    >
      <path
        d="m19.92 8.95-6.52 6.52c-.77.77-2.03.77-2.8 0L4.08 8.95"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={10}
        strokeWidth={strokeWidth}
      />
    </svg>
  );
};

const DashboardTable = ({
  columnData,
  data,
  initial_visible_values,
  searchField,
  statusOptions,
  statusColorMap,
  statusReplacement,
  deleteFunction = null,
  addFunction = null,
  editFunction = null,
  viewFunction = null,
  publishFunction = null,
  propertyStatusDropdown=false,
  updateStatus=null
}) => {
  //Initialiasing Values

  const userToken = Cookies.get("token");
  const userRole = Cookies.get("role");
  const userId = Cookies.get("id");

  const columns = columnData;

  const users = data;

  console.log('users>>>>>>>', users);


  const INITIAL_VISIBLE_COLUMNS = initial_visible_values;

  // state management
  const [filterValue, setFilterValue] = React.useState("");
  const [selectedKeys, setSelectedKeys] = React.useState(new Set([]));
  const [visibleColumns, setVisibleColumns] = React.useState(
    new Set(INITIAL_VISIBLE_COLUMNS),
  );
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [sortDescriptor, setSortDescriptor] = React.useState({
    column: "age",
    direction: "ascending",
  });
  const [page, setPage] = React.useState(1);

  const hasSearchFilter = Boolean(filterValue);

  const headerColumns = React.useMemo(() => {
    if (visibleColumns === "all") return columns;

    return columns.filter((column) =>
      Array.from(visibleColumns).includes(column.uid),
    );
  }, [visibleColumns]);

  const filteredItems = React.useMemo(() => {
    let filteredUsers = [...users];

    if (hasSearchFilter) {
      filteredUsers = filteredUsers.filter((user) =>
        user?.[searchField].toLowerCase().includes(filterValue.toLowerCase()),
      );
    }

    if (statusOptions !== undefined) {
      if (
        statusFilter !== "all" &&
        Array.from(statusFilter).length !== statusOptions.length
      ) {
        filteredUsers = filteredUsers.filter((user) =>
          Array.from(statusFilter).includes(user?.[statusReplacement]),
        );
      }
    }

    console.log('filter user>>>>', filteredUsers)

    return filteredUsers;
  }, [users, filterValue, statusFilter]);



  const pages = Math.ceil(filteredItems.length / rowsPerPage);

  const items = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;

    return filteredItems.slice(start, end);
  }, [page, filteredItems, rowsPerPage]);

  const sortedItems = React.useMemo(() => {
    return [...items].sort((a, b) => {
      const first = a[sortDescriptor.column];
      const second = b[sortDescriptor.column];
      const cmp = first < second ? -1 : first > second ? 1 : 0;

      return sortDescriptor.direction === "descending" ? -cmp : cmp;
    });
  }, [sortDescriptor, items]);

  const {fetchResellProperty,properties} = useResellPropertyContext();
  const [orderBy, setOrderBy] = useState("Publish");

  const renderCell = React.useCallback((user, columnKey) => {
    const cellValue = user[columnKey];

    switch (columnKey) {
      case "icon":
      case "mainImage":
        return (
          <Image src={cellValue} width={32} height={32} alt={"Image icon"} />
        );

      case "isBestSeller":
      case "isReadyToPublish":
      case "isPrimary":
      case "isApproved":
        return cellValue ? (
          <div className="w-max rounded-md border border-transparent bg-cta px-2.5 py-0.5 text-sm text-white shadow-sm transition-all">
            Yes
          </div>
        ) : (
          <div className="w-max rounded-md border border-transparent bg-red-500 px-2.5 py-0.5 text-sm text-white shadow-sm transition-all">
            No
          </div>
        );



      case "description":
        return (
          <p className="text-bold max-w-[400px] text-small capitalize">
            {" "}
            {user?.description}
          </p>
        );

        case "page":
          return (
            <p className="text-bold max-w-[400px] text-small capitalize">
              {" "}
              {user?.page}
            </p>
          );
          case "type":
            return (
              <p className="text-bold max-w-[400px] text-small capitalize">
                {" "}
                {user?.type}
              </p>
            );

      case "content":
        return (
          <p className="text-bold max-w-[400px] text-small capitalize">
            {
              removeHtmlTagFromContent(user?.content).length < 30 ? removeHtmlTagFromContent(user?.content) : removeHtmlTagFromContent(`${user?.content}...`)
            }

          </p>
        );

      case "mobile_no":
        return (
          <p className="text-bold max-w-[400px] text-small capitalize">
            {" "}
            {user?.mobile}
          </p>
        );

      case "postedDate":
        return (
          <p className="text-bold text-small capitalize">
            {new Date(user?.postedDate).toLocaleDateString("en-GB")}
          </p>
        );
      case "name":
        return <p className="text-bold text-small capitalize">{user?.name}</p>;
      case "Name":
        return (
          <p className="text-bold text-small capitalize">{user?.firstName + " " + user?.lastName}</p>
        );
      case "firstName":
        return (
          <p className="text-bold text-small capitalize">{user?.lastName}</p>
        );
      case "lastName":
        return (
          <p className="text-bold text-small capitalize">{user?.lastName}</p>
        );
      case "role":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-small capitalize">{cellValue}</p>
          </div>
        );
      case "serviceCategory":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-small capitalize">{cellValue?.title}</p>
          </div>
        );
      case "status":
        return (
          <Chip
            className="capitalize"
            color={statusColorMap[user?.status]}
            size="sm"
            variant="flat"
          >
            {cellValue}
          </Chip>
        );
      case "actions":
        return (
          <div className="relative flex items-center justify-end gap-2">
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light">
                  <VerticalDotsIcon className="text-default-300" />
                </Button>
              </DropdownTrigger>
              <DropdownMenu>
                {userRole == "admin" && publishFunction && !propertyStatusDropdown  && (
                  <DropdownItem
                    key="markReadyToPublish"
                    onClick={() => publishFunction(user?._id)}
                  >
                    Publish/Unpublish
                  </DropdownItem>
                )}
                  {(userRole == "admin" && publishFunction && orderBy === 'nonPublished') && (
                  <DropdownItem
                    key="markReadyToPublish"
                    onClick={() => publishFunction(user?._id)}
                  >
                    Publish
                  </DropdownItem>
                )}
                {viewFunction && (
                  <DropdownItem
                    key="view"
                    onClick={() => viewFunction(user?.slug)}
                  >
                    View
                  </DropdownItem>
                )}
                {editFunction && (
                  <DropdownItem
                    key="edit"
                    onClick={() => editFunction(user)}
                  >
                    Edit
                  </DropdownItem>
                )}

                {deleteFunction && (
                  <DropdownItem
                    key="delete"
                    onClick={() => deleteFunction(user?._id)}
                  >
                    Delete
                  </DropdownItem>
                )}
                    {updateStatus && (
                  <DropdownItem
                    key="update status"
                    onClick={() => updateStatus(user)}
                  >
                    Update status
                  </DropdownItem>
                )}
              </DropdownMenu>
            </Dropdown>
          </div>
        );
      default:
        return typeof cellValue === "string"
          ? capitalize(cellValue)
          : cellValue;
    }
  }, [orderBy]);

  const onNextPage = React.useCallback(() => {
    if (page < pages) {
      setPage(page + 1);
    }
  }, [page, pages]);

  const onPreviousPage = React.useCallback(() => {
    if (page > 1) {
      setPage(page - 1);
    }
  }, [page]);

  const onRowsPerPageChange = React.useCallback((e) => {
    setRowsPerPage(Number(e.target.value));
    setPage(1);
  }, []);

  const onSearchChange = React.useCallback((value) => {
    if (value) {
      setFilterValue(value);
      setPage(1);
    } else {
      setFilterValue("");
    }
  }, []);

  const onClear = React.useCallback(() => {
    setFilterValue("");
    setPage(1);
  }, []);

  const OrderByValues = {
    nonPublished: "Non publish",
    Publish: "Publish",
  };


  //NEW CODE 
  console.log('resellproperties>>>>>>>',properties)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const orderByRef = useRef(null);
  useOutsideClick(orderByRef, (event) => {
    if (!orderByRef.current.contains(event.target)) {
      setIsDropdownOpen(false);
    }
  });

  useEffect(()=>{
    if (orderBy === 'nonPublished') {
      fetchResellProperty(1,'nonPublished');
    }
    else{
      fetchResellProperty()
    }
  },[orderBy])

  const handleOptionChange = (value) => {
    console.log('value>>>',value)
    setOrderBy(value);
    setIsDropdownOpen(false);
  };

  //NEW CODE
  const topContent = React.useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <Input
            isClearable
            className="w-full rounded-lg shadow-[0_0_15px_rgba(0,0,0,0.2)] sm:max-w-[44%]"
            placeholder={`Search by ${capitalize(searchField)}...`}
            startContent={<SearchIcon />}
            value={filterValue}
            onClear={() => onClear()}
            onValueChange={onSearchChange}
          />
          <div className="flex gap-3 flex-wrap">

            {/* NEW CODE */}
            {
              propertyStatusDropdown && userRole === 'admin' &&   <div className="relative flex h-14 cursor-pointer items-center justify-center text-[14px] leading-[15.68px] text-light-gray">
              <span
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-1"
              >
                <span>Order by :</span>

                <div className="flex items-center gap-3">
                  <span className="text-black">
                    {OrderByValues[orderBy]}
                  </span>
                  <Image
                    src="/Arrow-down-simple.svg"
                    alt="Filter"
                    height={16}
                    width={16}
                  />
                </div>
              </span>
              {isDropdownOpen && (
                <div
                  className="absolute right-0 top-full z-200 w-[180px] rounded-3xl border border-basic bg-white p-4 px-4 text-sm leading-[15.68px]"
                  ref={orderByRef}
                  style={{
                    boxShadow: "0px 0px 30px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  {Object.keys(OrderByValues).map(
                    (element, index) => (
                      <label
                        key={index}
                        className="flex cursor-pointer items-center p-2 text-black"
                      >
                        <input
                          type="radio"
                          name="order"
                          value={element}
                          checked={orderBy === element}
                          onChange={() => handleOptionChange(element)}
                          className="mr-2 accent-black"
                        />
                        {OrderByValues[element]}
                      </label>
                    ),
                  )}
                </div>
              )}
            </div>
            }
          
            {/* NEW CODE */}
            {statusOptions !== undefined && (
              <Dropdown>
                <DropdownTrigger className="hidden sm:flex">
                  <Button
                    endContent={<ChevronDownIcon className="text-small" />}
                    variant="flat"
                  >
                    {capitalize(statusReplacement)}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu
                  disallowEmptySelection
                  aria-label="Table Columns"
                  closeOnSelect={false}
                  selectedKeys={statusFilter}
                  selectionMode={'multiple'}
                  onSelectionChange={setStatusFilter}
                >
                  {statusOptions.map((status) => (
                    <DropdownItem key={status.uid} className="capitalize">
                      {capitalize(status.name)}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            )}
            <Dropdown>
              <DropdownTrigger className="hidden sm:flex">
                <Button
                  endContent={<ChevronDownIcon className="text-small" />}
                  variant="flat"
                >
                  Columns
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                disallowEmptySelection
                aria-label="Table Columns"
                closeOnSelect={false}
                selectedKeys={visibleColumns}
                selectionMode="multiple"
                onSelectionChange={setVisibleColumns}
              >
                {columns.map((column) => (
                  <DropdownItem key={column.uid} className="capitalize">
                    {capitalize(column.name)}
                  </DropdownItem>
                ))}
              </DropdownMenu>
            </Dropdown>
            <Button
              className="bg-[#022D42] text-white"
              endContent={<PlusIcon />}
              onClick={addFunction}
            >
              Add New
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-base font-bold text-black">
            Total {users?.length} entries
          </span>
          <label className="font-base flex items-center font-bold text-black">
            Rows per page:
            <select
              className="items-center bg-transparent text-sm font-medium text-black outline-none"
              onChange={onRowsPerPageChange}
            >
              <option value="10">10</option>
              <option value="15">15</option>
              <option value="20">20</option>
            </select>
          </label>
        </div>
      </div>
    );
  }, [
    filterValue,
    statusFilter,
    visibleColumns,
    onRowsPerPageChange,
    users?.length,
    onSearchChange,
    hasSearchFilter,
    isDropdownOpen,
  ]);

  const bottomContent = React.useMemo(() => {
    return (
      <div className="flex items-center justify-between px-2 py-2">
        <Pagination
          isCompact
          showControls
          showShadow
          color="secondary"
          page={page}
          total={pages}
          onChange={setPage}
          className="z-0"
        />
        <div className="hidden w-[30%] justify-end gap-2 sm:flex">
          <Button
            isDisabled={pages === 1}
            size="sm"
            variant="flat"
            onPress={onPreviousPage}
            className="bg-cta-darker text-white"
          >
            Previous
          </Button>
          <Button
            isDisabled={pages === 1}
            size="sm"
            variant="flat"
            onPress={onNextPage}
            className="bg-cta-darker text-white"
          >
            Next
          </Button>
        </div>
      </div>
    );
  }, [selectedKeys, items.length, page, pages, hasSearchFilter]);

  return (
    
    <Table
      isHeaderSticky
      aria-label="Example table with custom cells, pagination and sorting"
      bottomContent={bottomContent}
      bottomContentPlacement="outside"
      classNames={{
        wrapper: "max-h-[700px]", // Add your background color here
      }}
      sortDescriptor={sortDescriptor}
      topContent={topContent}
      topContentPlacement="outside"
      onSortChange={setSortDescriptor}
    >
      <TableHeader columns={headerColumns} className="bg-cta-darker">
        {(column) => (
          <TableColumn
            key={column.uid}
            align={column.uid === "actions" ? "end" : "start"}
            allowsSorting={column.sortable}
            isSortable={column.sortable}
            className="bg-cta-darker text-white"
          >
            {column.name}
          </TableColumn>
        )}
      </TableHeader>

      <TableBody emptyContent={"No users found"} items={sortedItems}>
        {(item, index) => (
          <TableRow key={item.id}>
            {/* <TableCell>{index + 1}</TableCell> */}

            {(columnKey) => (
              <TableCell>{renderCell(item, columnKey)}</TableCell>
            )}
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

export default DashboardTable;
