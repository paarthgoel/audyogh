"use client";
import WrapperComp from "@/components/atoms/WrapperComp";
import { UseAppContext } from "@/context";
import dynamic from "next/dynamic";
import React, { useEffect } from "react";

const Loader = dynamic(() => import("@/components/atoms/Loader"));

const ContactOptions = dynamic(
  () =>
    import("@/components/ContactPageComponents/ContactOptions/ContactOptions"),
);
const ContactFaq = dynamic(
  () => import("@/components/ContactPageComponents/ContactFaq/ContactFaq"),
);
const ContactPageHero = dynamic(
  () =>
    import(
      "@/components/ContactPageComponents/ContactPageHero/ContactPageHero"
    ),
);

const Contact = () => {
  const { pageLoading, setPageLoading } = UseAppContext();
  useEffect(() => {
    setPageLoading(false);
  }, []);

  return pageLoading ? (
    <Loader />
  ) : (
    <WrapperComp className={'overflow-x-hidden'}>
      <ContactPageHero />
      <ContactOptions />
      <ContactFaq />

    </WrapperComp>
  );
};



export default Contact;
