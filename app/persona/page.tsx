import type { Metadata } from "next";
import { offer,title,description } from "./_ipip/settings";
import Landing from "./_ipip/Landing";

const image=offer.url+"/persona-og.png";
export const metadata:Metadata={
  title,description,alternates:{canonical:offer.url},
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,"max-image-preview":"large"}},
  openGraph:{title,description,url:offer.url,type:"website",locale:"sv_SE",images:[{url:image,width:1200,height:630,alt:"Persona – personlighetstest med Big Five"}]},
  twitter:{card:"summary_large_image",title,description,images:[image]},
};

export default function PersonaPage() {
  return <Landing/>;
}
