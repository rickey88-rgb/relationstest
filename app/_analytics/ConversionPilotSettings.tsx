"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { norwegian } from "../_content/market";
import { conversionBrowser, grantConversion, recordConversionStage, retryConversionWithdrawal, withdrawConversion } from "./conversionPilot.client";

export function ConversionPilotSettings() {
  const path = usePathname();
  const [active, setActive] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const canGrant = path === "/no" || path === norwegian.test;
  useEffect(() => {
    const update = () => setActive(Boolean(conversionBrowser()));
    const online = () => { retryConversionWithdrawal(); update(); };
    update();
    retryConversionWithdrawal();
    window.addEventListener("online", online);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("storage", update);
    };
  }, []);
  useEffect(() => {
    if (active && (path === norwegian.test || path === norwegian.questionnaire)) recordConversionStage("land");
  }, [active, path]);

  async function change(allow: boolean) {
    setPending(true);
    const done = await (allow ? grantConversion() : withdrawConversion());
    setActive(Boolean(conversionBrowser()));
    setStatus(done ? (allow ? "Frivillig måling er på." : "Frivillig måling er avsluttet.") :
      (allow ? "Målingen kunne ikke startes." : "Målingen er stoppet i nettleseren. Sletting prøves igjen når forbindelsen er tilgjengelig."));
    setPending(false);
  }

  return <details>
    <summary className="cursor-pointer underline underline-offset-2">Frivillig konverteringsmåling i testmiljø</summary>
    <div className="mt-2 max-w-prose space-y-3">
      <p>Hvis du uttrykkelig samtykker, bruker Relationsvarning en tilfeldig nettleserkode i sju dager til å måle besøk, teststeg, visning av rapporttilbud og kjøp. Vi kan knytte koden til en bekreftet betaling i testmiljøet. Deltakelse i AuDHD-testen kan gi opplysninger om helseinteresser.</p>
      <p>Testresultater, svar og kontoopplysninger inngår aldri. Måleunderlaget med kode slettes i løpet av 17 dager ved normal drift. Sammenslåtte tall lagres i inntil 180 dager. Du kan avslå eller trekke tilbake samtykket her. Testen og betaling fungerer uavhengig av valget.</p>
      <div className="flex flex-wrap gap-2">
        {!active && canGrant && <button type="button" className="min-h-11 rounded-md border border-neutral-300 px-3" disabled={pending}
          onClick={() => void change(true)}>Jeg samtykker uttrykkelig</button>}
        <button type="button" className="min-h-11 rounded-md border border-neutral-300 px-3" disabled={pending}
          onClick={() => void change(false)}>{active ? "Trekk tilbake samtykket" : "Avslå"}</button>
      </div>
      {status && <p role="status">{status}</p>}
    </div>
  </details>;
}
