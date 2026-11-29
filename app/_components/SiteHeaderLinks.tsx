
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./SiteHeader.module.css";

export default function SiteHeaderLinks({ bookPaths }: { bookPaths: readonly string[] }) {
  const pathname = usePathname();
  const links = [
    { href: "/verktyg", label: "Gratis NPF verktyg", color: styles.toolsNavLink, related: [] },
    { href: "/bocker", label: "Böcker", color: styles.booksNavLink, related: bookPaths },
  ];

  return links.map(({ href, label, color, related }) => {
    const inSection = pathname && [href, ...related].some((path) => pathname === path || pathname.startsWith(`${path}/`));
    const current = pathname === href ? "page" : inSection ? "location" : undefined;

    return <Link key={href} href={href} className={`${styles.navLink} ${color}`} aria-current={current}>
      {label}
    </Link>;
  });
}
