import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { bank } from "../../iq2/bank.server";
import { orderedIds, CURRENT_PRESENTATION } from "../../iq2/order";
import { designQuestion } from "../../iq2/presentation.server";
import LayoutAudit from "./LayoutAudit";

export const dynamic="force-dynamic";
export default async function Page(){
  const host=(await headers()).get("host")??"";
  if(process.env.NODE_ENV==="production"||!/^127\.0\.0\.1(?::\d+)?$|^localhost(?::\d+)?$|^\[::1\](?::\d+)?$/.test(host))notFound();
  return <LayoutAudit questions={orderedIds.map(id=>designQuestion(bank.find(q=>q.id===id)!,CURRENT_PRESENTATION))}/>;
}
