"use client";
import { useCallback, useState } from "react";
import Analysis from "../../iq2/Analysis";
export default function Preview(){const [done,setDone]=useState(false),complete=useCallback(()=>setDone(true),[setDone]);return done?<main style={{padding:40}}><h1>Demonstrationen är klar</h1><p>Inga individuella resultat visades.</p><button onClick={()=>setDone(false)}>Spela analyssekvensen igen</button></main>:<Analysis done={complete}/>;}
