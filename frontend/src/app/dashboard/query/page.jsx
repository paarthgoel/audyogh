"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardTable from "@/components/Table/Table";
// import AddService from "./add/AddService";
// import UpdateService from "./update/UpdateService";
import { useServiceCategoryContext } from "@/context/serviceCategoryContext";
import { useQueryContext } from "@/context/queryContext";

const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "NAME", uid: "name", sortable: true },
  { name: "CONTACT PHONE", uid: "phone" },
  { name: "Email", uid: "email", sortable: true },
  { name: "Message", uid: "message", sortable: true },
  { name: "Query", uid: "query", sortable: true },
  {name:"Page",uid:"page",sortable:true},
  {name:"Type",uid:"type",sortable:true},
  {name:"Status",uid:"status",sortable:true},
  { name: "ACTIONS", uid: "actions" },
  { name: "POSTED DATE", uid: "postedDate" },
];


  

const initial_visible_values = [
  "id",
  "name",
  "phone",
  'email',
  'message',
  'page',
  'type',
  'status',
  "actions",
];

const Query = () => {
  const router = useRouter();
  const {

    error,

  } = useServiceCategoryContext();
  const {fetchQuery,query,updateQueryStatus}  = useQueryContext()
  const [data,setData] = useState([]);

  useEffect(() => {

    fetchQuery()
    if (error) {
      toast.error(error); // Show error message if there is any
    }
  }, [error]);

  console.log('query>>>>',query)



  useEffect(() => {
    if (query?.length > 0) {
      const indexData = query?.map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setData(indexData);
    }
  }, [query]);


  const statusColorMap = {
    resolved: "success",
    agent: "warning",
  };

  const handleUpdateQueryStatus = async(query) =>{

     await  updateQueryStatus(query?._id)

  }

  console.log('data>>>>>>>>>>',data)
  return  (
    <div className="flex flex-col p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="mb-6 text-3xl font-semibold">Query</h1>
      </div>
      <DashboardTable
        columnData={columnsData}
        data={data}
        initial_visible_values={initial_visible_values}
        searchField={"name"}
        statusColorMap={statusColorMap}
        // deleteFunction={handleDelete}
        updateStatus={handleUpdateQueryStatus}
      />
    </div>
  );
};

export default Query;
