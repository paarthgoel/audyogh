"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Logo from "@/../public/assets/Logo.png";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Cookies from "js-cookie";
import axios from "axios";
import { IoMenu } from "react-icons/io5";
import useOutsideClick from "@/utils/useOutsideClick";

const Sidebar = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [role, setRole] = React.useState(null);
  const [sidebarMenu, setSidebarMenu] = React.useState(false);

  useEffect(() => {
    setRole(Cookies.get("role"));
  }, []);

  const links = [
    {
      path: "/dashboard",
      label: "Dashboard",
      roles: ["admin", "agent"],
    },
    {
      path: "/dashboard/services",
      label: "Services",
      roles: ["admin"],
    },
    {
      path: "/dashboard/service-category",
      label: "Service Category",
      roles: ["admin"],
    },
    {
      path: "/dashboard/properties",
      label: "Properties",
      roles: ["admin"],
    },
    {
      path: "/dashboard/schemas",
      label: "Schemas",
      roles: ["admin"],
    },
    { path: "/dashboard/amenities", label: "Amenities", roles: ["admin"] },
    {
      path: "/dashboard/property-types",
      label: "Property Types",
      roles: ["admin"],
    },
    {
      path: "/dashboard/facilities",
      label: "Facilities",
      roles: ["admin"],
    },
    {
      path: "/dashboard/users",
      label: "Users",
      roles: ["admin"],
    },
    {
      path: "/dashboard/blog",
      label: "Blog",
      roles: ["admin"],
    },
    {
      path: "/dashboard/resell-property",
      label: "Resale Property",
      roles: ["admin", "agent"],
    },
    {
      path: "/dashboard/query",
      label: "Query",
      roles: ["admin"],
    },
  ];

  const handleLogout = () => {
    Cookies.remove("token");
    Cookies.remove("role");
    axios.defaults.headers.common["Authorization"] = "";
    router.push("/login");
  };
  let sidebarRef = useRef(null);
  useOutsideClick(sidebarRef, () => setSidebarMenu(false));

  return (
    <div className="flex">

      <div className="min-w-full bg-white sm:hidden block fixed z-[60] top-0 left-0">
        <div className="border-b px-8 py-3 text-lg font-bold text-[#022d42] flex items-center justify-between text-[40px]">
          <Image onClick={() => router.push('/dashboard')} src={Logo} alt="audyogh" className="w-40" />
          <IoMenu onClick={() => setSidebarMenu(!sidebarMenu)} className="text-[40px] cursor-pointer" />
        </div>
      </div>

      {/* Sidebar */}
      <div ref={sidebarRef} className="">
        <div className={`fixed  ${sidebarMenu ? 'left-0' : '-left-[100%]'} duration-300 sm:left-0 z-50  top-0 flex h-full w-52 flex-col justify-between bg-white shadow-md`}>
          {/* Logo */}
          <div style={{ scrollbarWidth: 'none' }} className="h-full overflow-y-auto">
            <div className="border-b px-8 py-4 text-lg font-bold text-[#022d42]">
              <Image src={Logo} alt="audyogh" className="w-fit" />
            </div>

            {/* Navigation */}
            <ul className="space-y-2 p-4">
              {links
                .filter((link) => link.roles.includes(role))
                .map((link) => {
                  const isActive = pathName === link.path;

                  return (
                    <li
                      onClick={() => setSidebarMenu(false)}
                      key={link.path}
                      className={`rounded-md p-2 hover:opacity-95 ${isActive ? "bg-[#022d42] text-white" : ""
                        }`}
                    >
                      <Link
                        href={link.path}
                        prefetch={true}
                        className={`font-medium ${isActive ? "text-white" : "text-[#022d42]"}`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>

          {/* Logout Button */}
          <div>
            <div className="border-t p-4">
              <button
                onClick={handleLogout}
                className="w-full rounded-md bg-[#022d42] p-2 font-medium text-white hover:opacity-95"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="ml-56 flex-1 overflow-auto py-4">
        {/* Your main content goes here */}
        {/* Rest of the content */}
      </div>
    </div>
  );
};

export default Sidebar;
