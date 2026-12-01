"use client";

import React, { useMemo, useState } from "react";
import { useTable, useExpanded } from "@tanstack/react-table";
import { Link } from "next/link";

const PropertiesTable = ({ properties }) => {
  const [expandedProperty, setExpandedProperty] = useState(null);

  const toggleAccordion = (id) => {
    setExpandedProperty((prev) => (prev === id ? null : id));
  };

  // Define table columns
  const columns = useMemo(
    () => [
      {
        Header: "Title",
        accessor: "title", // Accesses `property.title`
      },
      {
        Header: "Slug",
        accessor: "slug", // Accesses `property.slug`
      },
      {
        Header: "Posted Date",
        accessor: "postedDate", // Accesses `property.postedDate`
      },
      {
        Header: "Main Image",
        accessor: "mainImage",
        Cell: ({ value }) => (
          <img
            src={value}
            alt="Property Main"
            className="w-16 h-16 object-cover rounded"
          />
        ),
      },
      {
        Header: "Is Ready to Publish",
        accessor: "isReadyToPublish",
        Cell: ({ value }) => (
          <span
            className={`px-2 py-1 rounded-md ${
              value ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
            }`}
          >
            {value ? "Yes" : "No"}
          </span>
        ),
      },
    ],
    []
  );

  const data = useMemo(() => properties, [properties]);

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    useTable({ columns, data }, useExpanded);

  return (
    <div className="w-full">
      <Link
        href="/dashboard/properties/add"
        className="self-end bg-[#022d42] text-white p-4 rounded-full shadow-lg hover:opacity-95 transition-colors mb-6"
      >
        Add Property 
      </Link>

      <table
        {...getTableProps()}
        className="min-w-full bg-white border border-gray-200 rounded-md shadow-sm"
      >
        <thead>
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()} className="bg-gray-100">
              {headerGroup.headers.map((column) => (
                <th
                  {...column.getHeaderProps()}
                  className="p-3 text-left text-gray-700"
                >
                  {column.render("Header")}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()}>
          {rows.map((row) => {
            prepareRow(row);
            const property = row.original; 
            return (
              <React.Fragment key={property._id}>
                <tr
                  {...row.getRowProps()}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {row.cells.map((cell) => (
                    <td
                      {...cell.getCellProps()}
                      className="p-3 border-t border-gray-200"
                    >
                      {cell.render("Cell")}
                    </td>
                  ))}
                  <td>
                    <button
                      onClick={() => toggleAccordion(property._id)}
                      className="text-blue-500 hover:underline"
                    >
                      {expandedProperty === property._id
                        ? "Hide Details"
                        : "Show Details"}
                    </button>
                  </td>
                </tr>
                {/* Accordion for details */}
                {expandedProperty === property._id && (
                  <tr>
                    <td colSpan={columns.length + 1}>
                      <div className="p-4 border-t bg-gray-50 space-y-2">
                        <p>
                          <strong>Address:</strong> {property.details.address}
                        </p>
                        <p>
                          <strong>City:</strong> {property.details.city}
                        </p>
                        <p>
                          <strong>State:</strong> {property.details.state}
                        </p>
                        <p>
                          <strong>Postal Code:</strong>{" "}
                          {property.details.postalCode}
                        </p>
                        <p>
                          <strong>Contact Name:</strong>{" "}
                          {property.details.contactName}
                        </p>
                        <p>
                          <strong>Contact Phone:</strong>{" "}
                          {property.details.contactPhone}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PropertiesTable;
