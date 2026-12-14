import type { Metadata } from "next";
import { offer,title,description } from "./_ipip/settings";
import Landing from "./_ipip/Landing";
import LegacyLanding from "./LegacyLanding";

const image=offer.url+"/persona-og.png";
const developing=process.env.NODE_ENV==="development";
export const metadata:Metadata=developing?{
  title,description,alternates:{canonical:offer.url},
  openGraph:{title,description,url:offer.url,type:"website",locale:"sv_SE",images:[{url:image,width:1200,height:630,alt:"Persona – personlighetstest med Big Five"}]},
  twitter:{card:"summary_large_image",title,description,images:[image]},
}:{};

export default function PersonaPage() {
  return developing ? <Landing/> : <LegacyLanding/>;
}
