"use client";
import { useSearchParams } from "next/navigation";
import { useEffect,useState,type ReactNode } from "react";
import Engine from "./Engine";
import TestLoading from "./TestLoading";
import { parseState, STORAGE_KEY } from "../test/model";
import { hasIq2Attempt } from "./transport";
/** Old paid return URLs retain their original calculator and recovery flow. */
export default function ReleaseBoundary({enabled,children}:{enabled:boolean;children:ReactNode}){
 const params=useSearchParams();
 const [legacy,setLegacy]=useState<boolean|null>(null);
 useEffect(()=>{
  if(!enabled)return;
  if(params.get("ny")==="1"){setLegacy(false);return;}
  try{
    const saved=parseState(localStorage.getItem(STORAGE_KEY));
    // Historical browser-local results remain available only in the browser
    // where they were stored. A return query alone cannot start the old test.
    const historical=!!saved&&(saved.answers.some(answer=>answer>=0)||saved.unlocked);
    setLegacy(historical&&(!hasIq2Attempt()||params.has("paid")||params.has("session_id")||params.get("legacy")==="1"));
  }catch{setLegacy(false);}
 },[enabled,params]);
 if(!enabled)return children;
 if(legacy===null)return <TestLoading/>;
 return legacy?children:<Engine/>;
}
