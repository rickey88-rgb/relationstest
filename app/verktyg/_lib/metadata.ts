
import type { Metadata } from "next";
import { siteUrl } from "./catalog";

export function toolMetadata(title: string, description: string, path: string): Metadata {
  const url = siteUrl + path;
  const images = [{
    url: "/verktyg/opengraph-image",
    width: 1200,
    height: 630,
    alt: "Relationsvarnings visuella timer, digitala timstock och Pomodoro-timer",
  }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, type: "website", locale: "sv_SE", siteName: "Relationsvarning" },
    twitter: { title, description, images, card: "summary_large_image" },
  };
}
