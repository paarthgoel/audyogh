"use client"

import type React from "react"
import dynamic from "next/dynamic"
import Loader from "@/components/atoms/Loader"
import { UseAppContext } from "@/context"
import { usePathname } from "next/navigation"

const Navbar = dynamic(() => import("@/components/Navbar/Navbar"), {
  loading: () => <Loader />,
})

const Footer = dynamic(() => import("@/components/Footer/Footer"), {
  loading: () => <Loader />,
})

const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  const { pageLoading } = UseAppContext()
  const pathname = usePathname()

  const excludedPaths = ["/industrial-property", "/resale-properties", "/listing"]
  const shouldShowFooter = !pageLoading && !excludedPaths.includes(pathname)

  return (
    <div className="relative overflow-visible">
      {children}
      {shouldShowFooter && <Footer />}
    </div>
  )
}

export default ClientLayout

