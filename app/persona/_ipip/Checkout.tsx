"use client";
import { useEffect,useRef,useState } from "react";
import { directCustomerEnabled } from "../../_lib/testAccounts/directPublic";
import { directRequest,pendingPurchases,startDirectCheckout } from "../../_lib/testAccounts/directClient";
import { offer } from "./settings";
import { questionVersion } from "./bank";
import { reportVersion } from "./score";
import s from "./persona.module.css";

export default function Checkout({answers,saving}:{answers:number[];saving:boolean}){
  const [available,setAvailable]=useState(false),[busy,setBusy]=useState(false),[consent,setConsent]=useState(false);
  const [error,setError]=useState(false);
  const lock=useRef(false);
  const amount=offer.sek*100;
  useEffect(()=>{
    if(!directCustomerEnabled())return;
    let active=true;
    void directRequest({action:"capabilities"}).then(value=>{
      const p=value.tests?.find((m:{product:string})=>m.product==="persona_test");
      if(active)setAvailable(p?.checkout===true&&p.questionVersion===questionVersion&&p.reportVersion===reportVersion&&
        p.amount===amount&&p.checkoutReportVersions?.includes(reportVersion)===true&&value.guestRecovery===true);
    }).catch(()=>{if(active)setAvailable(false);});
    return ()=>{active=false;};
  },[amount]);
  async function pay(){
    if(lock.current||!consent||!available)return;
    lock.current=true;setBusy(true);setError(false);
    try{await startDirectCheckout("persona_test",{questionVersion,reportVersion,answers},amount);}
    catch{setError(true);lock.current=false;setBusy(false);}
  }
  return <form onSubmit={e=>{e.preventDefault();void pay();}}>
    <label><input type="checkbox" required disabled={busy} checked={consent} onChange={e=>setConsent(e.target.checked)}/>
    <span>Jag samtycker till att mina testsvar, inklusive svar om politiska värderingar och känslor, behandlas och lagras krypterat för rapportleverans. Gäståtkomst gäller i högst sju dagar. Kontosparning väljs separat på Mina sidor. <a href="/mina-sidor/tester/integritet" target="_blank" rel="noreferrer">Om behandlingen</a></span></label>
    {!saving&&<p className={s.fine}>Välj lokal sparning nedan innan du går vidare om du vill kunna återvända till svaren efter ett avbrutet köp.</p>}
    <button type="submit" className={s.primary} disabled={!available||!consent||busy}>{busy?"Öppnar Stripe…":"Köp min rapport för "+offer.sek+" kr →"}</button>
    <p className={s.fine}>Betala med Stripe utan konto. Du får ett mejl med instruktioner när rapporten är klar. <a href="/villkor" target="_blank" rel="noreferrer">Köpvillkor</a></p>
    {!available&&<p role="status">Köp är stängt i den här miljön. Du kan <a href="/persona/dev-ipip" target="_blank" rel="noreferrer">läsa exempelrapporten här ↗</a>.</p>}
    {error&&<p role="alert">Betalningen kunde inte starta. Försök igen eller kontrollera ditt köp på Mina sidor.</p>}
    {pendingPurchases().some(x=>x.product==="persona_test")&&<a href="/mina-sidor">Redan betalat? Öppna ditt köp på Mina sidor</a>}
  </form>;
}
