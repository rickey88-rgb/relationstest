"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { conversionStudies, type ConversionStudyId } from "./conversionPilot";
import { canWithdrawConversion, grantConversion, recordConversionStage, retryConversionWithdrawal, withdrawConversion } from "./conversionPilot.client";

export function ConversionPilotSettings({ study, window: pilotWindow = null }: { study: ConversionStudyId; window?: { from: number; until: number } | null }) {
  const path = usePathname();
  const { product, publicPath, landing, questionnaire } = conversionStudies[study];
  const swedish = study === "sv-audhd-v1";
  const [active, setActive] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [adult, setAdult] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const canGrant = (path === publicPath || path === landing)
    && (!pilotWindow || (now >= pilotWindow.from && now < pilotWindow.until));
  useEffect(() => {
    const update = () => { setActive(canWithdrawConversion(product)); setNow(Date.now()); };
    const online = () => { retryConversionWithdrawal(); update(); };
    update();
    retryConversionWithdrawal();
    window.addEventListener("online", online);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("storage", update);
    };
  }, [product]);
  useEffect(() => {
    if (active && (path === landing || path === questionnaire)) recordConversionStage(product, "land");
  }, [active, path, landing, questionnaire, product]);

  async function change(allow: boolean) {
    setPending(true);
    const done = await (allow ? grantConversion(study, adult, pilotWindow) : withdrawConversion());
    setActive(canWithdrawConversion(product));
    if (allow) {
      const started = swedish ? "Frivillig mätning är på." : "Frivillig måling er på.";
      const failed = swedish ? "Mätningen kunde inte starta." : "Målingen kunne ikke startes.";
      setStatus(done ? started : failed);
    } else {
      const stopped = swedish ? "Frivillig mätning är av." : "Frivillig måling er avsluttet.";
      const retry = swedish ? "Mätningen är av. Radering provas igen när du är online." : "Målingen er stoppet. Sletting prøves igjen ved ny forbindelse.";
      setStatus(done ? stopped : retry);
    }
    setPending(false);
  }

  if (!canGrant && !active && !status) return null;
  return <details>
    <summary className="cursor-pointer underline underline-offset-2">{swedish ? "Frivillig konverteringsmätning i testmiljön" : "Frivillig konverteringsmåling i testmiljø"}</summary>
    <div className="mt-2 max-w-prose space-y-3">
      {swedish ? <>
        <p>Jag samtycker uttryckligen till att Relationsvarning använder en slumpkod för att under högst sju dagar koppla mitt besök, min teststart, slutförandet, visningen av rapporterbjudandet och ett eventuellt verifierat köp i testmiljön. Syftet är att förstå hur testet och köpflödet fungerar. Kopplingen kan ge upplysningar om min hälsa.</p>
        <p>Testsvar, resultat och kontouppgifter ingår inte. Kodanknutna uppgifter gallras ur statistikdatabasen inom 17 dagar vid normal drift. Gruppstatistik sparas i högst 180 dagar. Jag kan när som helst återkalla valet här. Valet påverkar varken testet, köpet eller rapportåtkomsten.</p>
        <p><Link className="underline" href="/integritet#audhd-pilot">Så behandlas uppgifterna och så utövar jag mina rättigheter</Link></p>
        {!active && canGrant && <label className="inline-flex min-h-11 items-center gap-2"><input type="checkbox" checked={adult}
          onChange={event => setAdult(event.target.checked)} />Jag är 18 år eller äldre</label>}
      </> : <>
        <p>Hvis du uttrykkelig samtykker, bruker Relationsvarning en tilfeldig nettleserkode i sju dager til å måle besøk, teststeg, visning av rapporttilbud og kjøp. Vi kan knytte koden til en bekreftet betaling i testmiljøet. Deltakelse i AuDHD-testen kan gi opplysninger om helseinteresser.</p>
        <p>Testresultater, svar og kontoopplysninger inngår aldri. Måleunderlaget med kode slettes i løpet av 17 dager ved normal drift. Sammenslåtte tall lagres i inntil 180 dager. Du kan avslå eller trekke tilbake samtykket her. Testen og betaling fungerer uavhengig av valget.</p>
      </>}
      <div className="flex flex-wrap gap-2">
        {!active && canGrant && <button type="button" className="min-h-11 rounded-md border border-neutral-300 px-3" disabled={pending || (swedish && !adult)}
          onClick={() => void change(true)}>{swedish ? "Jag samtycker uttryckligen" : "Jeg samtykker uttrykkelig"}</button>}
        <button type="button" className="min-h-11 rounded-md border border-neutral-300 px-3" disabled={pending}
          onClick={() => void change(false)}>{swedish ? active ? "Återkalla samtycket" : "Avstå" : active ? "Trekk tilbake samtykket" : "Avslå"}</button>
      </div>
      {status && <p role="status">{status}</p>}
    </div>
  </details>;
}
