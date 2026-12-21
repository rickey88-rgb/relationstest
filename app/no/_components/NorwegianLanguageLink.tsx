"use client";

import { usePathname } from "next/navigation";
import { norwegian, swedishToNorwegian } from "../../_content/market";

export function NorwegianLanguageLink({ placement = "header" }: { placement?: "header" | "footer" }) {
  const pathname = usePathname();
  if (pathname === norwegian.test || pathname.startsWith(norwegian.test + "/") || placement === "footer") return null;
  const swedish = Object.keys(swedishToNorwegian).find(path => swedishToNorwegian[path] === pathname) ?? "/audhd-test";
  return <a href={swedish} lang="sv" hrefLang="sv-SE" className="py-3 underline underline-offset-4">Svenska</a>;
}
