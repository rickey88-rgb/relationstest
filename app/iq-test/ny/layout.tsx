import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { iq2PreviewEnabled } from "../iq2/availability.server";
export const metadata:Metadata={title:"IQ 2.0 – förhandsversion",openGraph:{title:"IQ 2.0 – förhandsversion",images:[{url:"https://www.relationsvarning.se/iq-test/og",width:1200,height:630}]},robots:{index:false,follow:false},alternates:{canonical:"https://www.relationsvarning.se/iq-test"}};
export const dynamic="force-dynamic";
export default function Layout({children}:{children:React.ReactNode}){if(!iq2PreviewEnabled())notFound();return children;}
