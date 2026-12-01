"use client";
import { useAuthContext } from "@/context/AuthContext";
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import Loader from "@/components/atoms/Loader";
import toast from "react-hot-toast";
import DashboardTable from "@/components/Table/Table";
import { useRouter } from "next/navigation";

const columnsData = [
  { name: "ID", uid: "id", sortable: true },
  { name: "Name", uid: "Name", sortable: true },
  { name: "EMAIL", uid: "email", sortable: true },
  { name: "ROLE", uid: "role", sortable: true },
  { name: "ACTIONS", uid: "actions" },
];

const initial_visible_values = [
  "id",
  "Name",
  "email",
  "role",
  "actions",
];

const statusOptions = [
  { name: "Admin", uid: "admin" },
  { name: "Agent", uid: "agent" },
];

const statusColorMap = {
  admin: "success",
  agent: "warning",
};

const AdminUsers = () => {
  //HOOK'S CONFIG
  const router = useRouter()

  //STATE CONFIG
  const [activeTab, setActiveTab] = useState("All");
  const [users, setUsers] = useState([]);
  const { getAllUsers, registerUser, deleteUser } = useAuthContext();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleTabClick = () => {
    setActiveTab(tab);
    // Add filter logic here if needed
  };

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      phoneNumber: "",
      email: "",
      password: "",
    },
    onSubmit: async (values, { resetForm }) => {
      setLoading(true);
      try {
        const { data } = await registerUser({ ...values, role: "admin" });
        if (data) {
          console.log("data of admin ", data);
          setUsers((prevUsers) => [
            ...prevUsers,
            { ...data, id: prevUsers.length + 1 }, // Assigning id based on the current number of users
          ]);
          setShowModal(false);
          resetForm();
        }
      } catch (error) {
        console.error("Error registering admin:", error);
      } finally {
        setLoading(false);
      }
    },
  });

  useEffect(() => {
    (async () => {
      const data = await getAllUsers();
      const indexedData = data.map((user, index) => ({
        ...user,
        id: index + 1,
      }));
      setUsers(indexedData);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    users?.map((element, index) => { });
  }, [users]);

  const handleDelete = async () => {
    const data = await deleteUser(id);
    if (data.user) {
      setUsers((prev) => prev.filter((user) => user._id !== id));
      toast.success("User deleted successfully");
    }
  };

  const handleEdit = (user) => {
    window.alert("Not allow to edit");
  };

  const handleViewDraft = (slug) => {
    console.log('slug>>>',slug);
    router.push(`/dashboard/users/${slug}`);
  };

  console.log('userdata>>>',users)

  return loading ? (
    <Loader></Loader>
  ) : (
    <div className="flex w-full flex-col gap-5 p-6">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-3xl font-bold">Users</h1>

        {/* <button
                        className="bg-[#022d42] text-white px-4 py-2 rounded-md hover:opacity-95 transition-colors "
                        onClick={() => setShowModal(true)}
                    >
                        Add New Admins
                    </button> */}
      </div>
      <DashboardTable
        columnData={columnsData}
        data={users}
        initial_visible_values={initial_visible_values}
        searchField={"email"}
        statusOptions={statusOptions}
        statusColorMap={statusColorMap}
        statusReplacement={"role"}
        deleteFunction={handleDelete}
        addFunction={() => setShowModal(true)}
        editFunction={handleEdit}
        viewFunction={handleViewDraft}
      />

      {showModal && (
        <div
          className="fixed left-0 top-0 flex h-screen w-screen items-center justify-center bg-black bg-opacity-20"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={formik.handleSubmit}
            className="shadow-[0_0_20px_rgba(0,0,0,0.2] flex w-[400px] flex-col gap-4 rounded-md bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              placeholder="First Name"
              name="firstName"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              className="border-gray flex-grow rounded-md border-2 bg-transparent p-2 outline-none"
            />
            <input
              type="text"
              placeholder="Last Name"
              name="lastName"
              value={formik.values.lastName}
              onChange={formik.handleChange}
              className="border-gray flex-grow rounded-md border-2 bg-transparent p-2 outline-none"
            />
            <input
              type="text"
              placeholder="Phone Number"
              name="phoneNumber"
              value={formik.values.phoneNumber}
              onChange={formik.handleChange}
              className="border-gray flex-grow rounded-md border-2 bg-transparent p-2 outline-none"
            />
            <input
              type="email"
              placeholder="Email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              className="border-gray flex-grow rounded-md border-2 bg-transparent p-2 outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              className="border-gray flex-grow rounded-md border-2 bg-transparent p-2 outline-none"
            />

            <button
              type="submit"
              onClick={(e) => e.stopPropagation()}
              className="rounded-md bg-[#022d42] px-4 py-2 text-white transition-colors hover:opacity-95"
            >
              Add New Admin
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
