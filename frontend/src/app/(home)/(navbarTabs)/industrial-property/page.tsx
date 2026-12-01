import React, { Suspense } from 'react'
import dynamic from 'next/dynamic';
const ListingPage = dynamic(() => import('../../listing/page'));
const Loader = dynamic(() => import('@/components/atoms/Loader'));


const IndustrialPropertyPage = () => {
    return (
        <Suspense fallback={<Loader />}>
            <ListingPage  ></ListingPage>
        </Suspense>
    )
}

export default IndustrialPropertyPage