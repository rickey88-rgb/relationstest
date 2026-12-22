import type { ReactNode } from "react";
import s from "./iq2.module.css";
import u from "./testUx.module.css";

export default function TestLoading({waiting=false,error}:{waiting?:boolean;error?:ReactNode}){
  return <div data-iq2-flow className={`${s.root} ${s.dark} ${u.darkPage} ${u.loadingScreen}`}>
    <main className={u.loadingContent}>
      <p className={u.darkKicker}>RELATIONSVARNING / IQ</p>
      <p role="status">{waiting?"Ditt testförsök väntar på anslutning.":"Hämtar ditt test…"}</p>
      {error}
    </main>
  </div>;
}
