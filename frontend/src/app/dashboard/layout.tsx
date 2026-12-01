// app/layout.tsx (Global Layout)
import { PropertyProvider } from "@/context/PropertyContext";
import "../globals.css";
import dynamic from "next/dynamic";
import { Toaster } from "react-hot-toast";
import { SchemaProvider } from "@/context/SchemaContext";
import { AmenityProvider } from "@/context/AmenityContext";
import { ServiceCategoryProvider } from "@/context/serviceCategoryContext"
import { NavbarTabProvider } from "@/context/NavbarTabContext"
import { ServicesProvider } from "@/context/ServicesContext"
import { ResellPropertyProvider } from "@/context/ResellPropertyContext"
import { PropertyFilterOptionProvider } from "@/context/FilterOptionContext"
import { BlogProvider } from "@/context/blogContext"
import { UserProvider } from "@/context/AuthContext";
import { DashboadProvider } from "@/context/DashboardContext"
import { UserPropertyProvider } from "@/context/UserPropertyContext"
import { QueryProvider } from "@/context/queryContext"
import { NextUIProvider } from "@nextui-org/react";
import UserLoginWrapper from "@/components/atoms/UserLoginWrapper";
export const metadata = {
  title: "Audyogh - Premier Industrial Real Estate Marketplace",
  description: "One stop solution for all your industrial needs",
};
const Sidebar = dynamic(() => import("@/components/Dashboard/Sidebar"));


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Add any head metadata here (e.g., title, meta tags, etc.) */}
      </head>
      <body>
        <UserLoginWrapper >

          <div className="flex sm:flex-row flex-col">

            <Sidebar />

            <main className="flex-1 bg-gray-100  py-6 px-0  sm:p-6 sm:pt-0 pt-16 overflow-x-hidden">
              <UserPropertyProvider>
                <QueryProvider>

                  <BlogProvider>
                    <ResellPropertyProvider>
                      <ServiceCategoryProvider>

                        <PropertyProvider>
                          <SchemaProvider>
                            <AmenityProvider>
                              <ServicesProvider>
                                <NavbarTabProvider>
                                  <PropertyFilterOptionProvider>
                                    <UserProvider>
                                      <DashboadProvider>

                                        <NextUIProvider>
                                          <Toaster />
                                          {children}

                                        </NextUIProvider>
                                      </DashboadProvider>

                                    </UserProvider>
                                  </PropertyFilterOptionProvider>
                                </NavbarTabProvider>
                              </ServicesProvider>

                            </AmenityProvider>
                          </SchemaProvider>
                        </PropertyProvider>
                      </ServiceCategoryProvider>
                    </ResellPropertyProvider>
                  </BlogProvider>
                </QueryProvider>
              </UserPropertyProvider>

            </main>
          </div>
        </UserLoginWrapper >

      </body>
    </html >
  );
}
