"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { conversionStudies, type ConversionStudyId } from "./conversionPilot";
import { conversionBrowser, grantConversion, recordConversionStage, retryConversionWithdrawal, withdrawConversion } from "./conversionPilot.client";

export function ConversionPilotSettings({ study }: { study: ConversionStudyId }) {
  const path = usePathname();
  const { product, publicPath, landing, questionnaire } = conversionStudies[study];
  const swedish = study === "sv-audhd-v1";
  const [active, setActive] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const canGrant = path === publicPath || path === landing;
  useEffect(() => {
    const update = () => setActive(Boolean(conversionBrowser(product)));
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
    const done = await (allow ? grantConversion(study) : withdrawConversion());
    setActive(Boolean(conversionBrowser(product)));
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
        <p>Med ditt uttryckliga samtycke använder Relationsvarning en slumpkod i din webbläsare i sju dagar för att mäta besök, teststeg, visning av rapporterbjudandet och köp för svenska AuDHD-testet. Koden kan kopplas till en verifierad betalning i testmiljön. Deltagande i testet kan avslöja uppgifter om hälsa.</p>
        <p>Mätningen utesluter svar, resultat och kontouppgifter. Underlaget med kod gallras inom 17 dagar vid normal drift. Gruppstatistik sparas i högst 180 dagar. Du kan återkalla valet här. Test och köp fungerar oavsett vad du väljer.</p>
      </> : <>
        <p>Hvis du uttrykkelig samtykker, bruker Relationsvarning en tilfeldig nettleserkode i sju dager til å måle besøk, teststeg, visning av rapporttilbud og kjøp. Vi kan knytte koden til en bekreftet betaling i testmiljøet. Deltakelse i AuDHD-testen kan gi opplysninger om helseinteresser.</p>
        <p>Testresultater, svar og kontoopplysninger inngår aldri. Måleunderlaget med kode slettes i løpet av 17 dager ved normal drift. Sammenslåtte tall lagres i inntil 180 dager. Du kan avslå eller trekke tilbake samtykket her. Testen og betaling fungerer uavhengig av valget.</p>
      </>}
      <div className="flex flex-wrap gap-2">
        {!active && canGrant && <button type="button" className="min-h-11 rounded-md border border-neutral-300 px-3" disabled={pending}
          onClick={() => void change(true)}>{swedish ? "Jag samtycker uttryckligen" : "Jeg samtykker uttrykkelig"}</button>}
        <button type="button" className="min-h-11 rounded-md border border-neutral-300 px-3" disabled={pending}
          onClick={() => void change(false)}>{swedish ? active ? "Återkalla samtycket" : "Avstå" : active ? "Trekk tilbake samtykket" : "Avslå"}</button>
      </div>
      {status && <p role="status">{status}</p>}
    </div>
  </details>;
}
