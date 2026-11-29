"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { CONSENT_EVENT, trackEvent } from "../_analytics/analytics";
import type { weeklyBook } from "../_lib/weeklyBook.server";
import styles from "../home.module.css";

type FeaturedBook = NonNullable<ReturnType<typeof weeklyBook>>;

export default function WeeklyBook({ book }: { book: FeaturedBook }) {
  const panel = useRef<HTMLElement>(null);
  const router = useRouter();
  const { productId, week, nextMonday } = book;

  useEffect(() => {
    if (!panel.current) return;
    const mobile = window.matchMedia("(max-width: 700px)");
    let visible = false;
    let viewed = false;
    let refreshed = false;

    function refreshIfDue() {
      if (mobile.matches || document.visibilityState !== "visible" || refreshed || Date.now() < nextMonday) return;
      refreshed = true;
      router.refresh();
    }

    function trackView() {
      if (!visible || mobile.matches || document.visibilityState !== "visible" || viewed || Date.now() >= nextMonday) return;
      viewed = trackEvent("weekly_book_view", { product_id: productId, offer_position: "home_hero" });
    }

    function onVisibility() {
      refreshIfDue();
      trackView();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .25;
      onVisibility();
    }, { threshold: .25 });
    observer.observe(panel.current);
    const timeout = window.setTimeout(refreshIfDue, Math.max(0, nextMonday - Date.now()));
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener(CONSENT_EVENT, trackView);
    mobile.addEventListener("change", onVisibility);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(CONSENT_EVENT, trackView);
      mobile.removeEventListener("change", onVisibility);
    };
  }, [nextMonday, productId, router]);

  function trackClick(label: string, path: string) {
    trackEvent("weekly_book_click", { product_id: productId, cta_label: label, destination_page: path, offer_position: "home_hero" });
  }

  return (
    <section ref={panel} aria-labelledby="weekly-book-heading" className={styles.weeklyBook} data-weekly-book={book.id} data-book-week={week}>
      <div className={styles.weeklyBookHeading}>
        <h2 id="weekly-book-heading">Veckans bok</h2>
        <Link href="/bocker" className={styles.weeklyBookAll} onClick={() => trackClick("Se alla böcker", "/bocker")}>Se alla böcker</Link>
      </div>

      <div className={styles.weeklyBookBody}>
        <div className={styles.weeklyBookStage}>
          <Image {...book.image} alt="" sizes="(max-width: 700px) 1px, (max-width: 1000px) 120px, 168px" className={styles.weeklyBookCover} />
        </div>
        <div className={styles.weeklyBookDetails}>
          <p className={styles.weeklyBookAuthor}>{book.author}</p>
          <h3>{book.title}</h3>
          <p className={styles.weeklyBookDescription}>{book.description}</p>
          <ul className={styles.weeklyBookReasons}>
            {book.reasons.map((reason) => <li key={reason}>{reason}</li>)}
          </ul>
        </div>
      </div>

      <div className={styles.weeklyBookPurchase}>
        <div><p className={styles.weeklyBookPrice}>{book.price} kr</p><p className={styles.weeklyBookDelivery}>Digital leverans (PDF)</p></div>
        <Link href={book.path} className={styles.weeklyBookCta} onClick={() => trackClick("Upptäck boken", book.path)}>Upptäck boken</Link>
      </div>
    </section>
  );
}
