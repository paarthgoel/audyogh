"use client"
import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useUserPropertyContext } from "@/context/UserPropertyContext"
import type { PropertiesDataInterface } from "@/utils/allInterfaces"
import { UseAppContext } from "@/context"
import { usePathname } from "next/navigation"

const Loader = dynamic(() => import("@/components/atoms/Loader"))
const Listing = dynamic(() => import("@/components/Listing/Listing"))
const Hero = dynamic(() => import("@/components/Hero/Hero"))
const Services = dynamic(() => import("@/components/ServicesComponent/ServicesComponent"))
const Collections = dynamic(() => import("@/components/Collections/Collections"))
const ListingLine = dynamic(() => import("@/components/ListingLine/ListingLine"))
const Video = dynamic(() => import("@/components/VideoComponent/VideoComponent"))
const TrustedCompanies = dynamic(() => import("@/components/TrustedCompanies/TrustedCompanies"))
const BlogSection = dynamic(() => import("@/components/BlogSection/BlogSection"))
const WorldMapListing = dynamic(() => import("@/components/WorldMapListing/WorldMapListing"))

const HomePage = () => {
  const [entirePropertyList, setEntirePropertyList] = useState<PropertiesDataInterface[]>([])
  const { returnAllProperties } = useUserPropertyContext()
  const { pageLoading, setPageLoading, setHeroVisible } = UseAppContext()
  const pathname = usePathname()

  // Fetch properties data
  useEffect(() => {
    const fetchProperties = async () => {
      const data = await returnAllProperties()
      setEntirePropertyList(data?.properties)
      setPageLoading(false)
    }

    fetchProperties()

    // Safely scroll to top only in browser environment
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0)
    }

    // Cleanup: Set isHeroVisible to true on unmount
    return () => {
      setHeroVisible(true)
    }
  }, [])

  // Handle pathname changes for scrolling
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return (
    <>
      <Hero />
      <Services />
      <Collections />
      {!pageLoading ? <Listing data={entirePropertyList} /> : <Loader />}
      {!pageLoading ? <WorldMapListing data={entirePropertyList} /> : <Loader />}
      <Video />
      {/* <AboutUs /> */}
      <ListingLine heading="Best Sellers" />
      <BlogSection />
      {/* <Testimonials /> */}
      <ListingLine heading="India Trending" />
      <TrustedCompanies />
    </>
  )
}

export default HomePage

