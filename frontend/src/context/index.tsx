"use client"
import { createContext, useContext, useEffect, useState } from "react";


export const AppContext = createContext<any>(undefined);


interface CompareListItem {
    _id: string;
    title: string;
    slug: string;
    description: string;
    price: number;
    address: string;
    lat: number;
    lng: number;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    mainImage: string;
    isReadyToPublish: boolean;
    isBestSeller: boolean;
    postedData: string;
    images: string[];
    amenities: {
        _id: string;
        name: string;
        icon: string;
        description: string;
    }[];
    details: {
        [key: string]: number | string | boolean;
    };
}

export function AppWrapper({ children }: {
    children: React.ReactNode
}) {
    const [pageLoading, setPageLoading] = useState(true)

    const [compareListData, setCompareListData] = useState<CompareListItem[]>([])

    const [individualProperty, setIndividualProperty] = useState<CompareListItem | null>(null)

    const addToCompareListData = (data: CompareListItem) => {
        setCompareListData([...compareListData, data])
    }

    const removeFromCompareListData = (id: string) => {
        setCompareListData(compareListData.filter((data) => data._id !== id))
    }

    const isInCompareList = (id: string) => {
        return compareListData.some((data) => data._id === id)
    }

    const [isHeroVisible, setHeroVisible] = useState(true);


    return (
        <AppContext.Provider value={{ pageLoading, setPageLoading, compareListData, addToCompareListData, removeFromCompareListData, isInCompareList, individualProperty, setIndividualProperty, isHeroVisible, setHeroVisible }}>

            {children}

        </AppContext.Provider>
    )
}


export function UseAppContext() {
    const context = useContext(AppContext)
    if (!context) {
        throw new Error("UseAppContext must be used within an AppWrapper");
    }
    return context;
}

