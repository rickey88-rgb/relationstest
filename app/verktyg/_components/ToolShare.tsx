
"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CONSENT_EVENT, trackEvent } from "../../_analytics/analytics";
import { siteUrl, toolPath, type Tool, type ToolId } from "../_lib/catalog";
import styles from "../tools.module.css";

type ShareId = ToolId | "verktyg";
const noSubscription = () => () => {};
const shareUnavailable = () => false;

export function ToolView({ id }: { id: ShareId }) {
  const seen = useRef<ShareId | null>(null);
  useEffect(() => {
    function sendView() {
      if (seen.current !== id && trackEvent("tool_view", { tool_id: id })) seen.current = id;
    }
    sendView();
    window.addEventListener(CONSENT_EVENT, sendView);
    return () => window.removeEventListener(CONSENT_EVENT, sendView);
  }, [id]);
  return null;
}

export default function ToolShare({ id, title, description, path }: { id: ShareId; title: string; description: string; path: string }) {
  const [notice, setNotice] = useState("");
  const url = siteUrl + path;
  const shareData = { title, text: description, url };
  const emailBody = `${description}\r\n\r\n${url}`;
  const canShare = useSyncExternalStore(noSubscription, () => {
    try { return typeof navigator.share === "function" && (navigator.canShare?.(shareData) ?? true); }
    catch { return false; }
  }, shareUnavailable);

  async function nativeShare() {
    setNotice("");
    try {
      await navigator.share(shareData);
      trackEvent("tool_share", { tool_id: id, share_method: "native" });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setNotice("Delningen kunde inte öppnas. Du kan kopiera länken eller dela via e-post.");
    }
  }

  return (
    <section className={styles.sharePanel} aria-labelledby="share-heading">
      <h2 id="share-heading">Dela med någon</h2>
      <p>{id === "verktyg"
        ? "Känner du någon som skulle ha nytta av de här verktygen? Dela dem gärna. Våra verktyg är helt gratis och kräver ingen registrering."
        : "Känner du någon som skulle ha nytta av det här verktyget? Dela det gärna. Våra verktyg är helt gratis och kräver ingen registrering."}</p>
      <div className={styles.shareActions}>
        <CopyButton id={id} value={url} kind="link" />
        {canShare && <button type="button" className={styles.button} onClick={() => void nativeShare()}>Dela</button>}
        <a className={styles.button} href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(emailBody)}`}
          onClick={() => trackEvent("tool_share", { tool_id: id, share_method: "email" })}>Dela via e-post</a>
      </div>
      <p role="status" className={notice ? styles.feedback : styles.srOnly}>{notice}</p>
    </section>
  );
}

export function ToolResources({ tools }: { tools: readonly Tool[] }) {
  return (
    <section className={styles.sharePanel} aria-labelledby="resources-heading">
      <h2 id="resources-heading">För skola, vård och NPF-stöd</h2>
      <p>Arbetar du inom skola, vård eller NPF-stöd? Du får gärna rekommendera och länka till våra kostnadsfria verktyg från din webbplats eller resurslista. Det gäller också dig som arbetar med stöd på en arbetsplats.</p>
      <div className={styles.resources}>
        {tools.map((tool) => {
          const html = `<a href="${siteUrl + toolPath(tool.id)}">${tool.name}</a>`;
          return (
            <details key={tool.id} className={styles.settings}>
              <summary>Länka till {tool.name.toLowerCase()}</summary>
              <div className={styles.settingsFields}>
                <p>{tool.linkDescription}</p>
                <code className={styles.htmlCode}>{html}</code>
                <div className={styles.shareActions}>
                  <CopyButton id={tool.id} value={tool.linkDescription} kind="description" />
                  <CopyButton id={tool.id} value={html} kind="html" />
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}

function CopyButton({ id, value, kind }: { id: ShareId; value: string; kind: "link" | "html" | "description" }) {
  const [notice, setNotice] = useState("");
  const [manual, setManual] = useState(false);
  const fallback = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (manual) {
      fallback.current?.focus();
      fallback.current?.select();
    }
  }, [manual]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      trackEvent(kind === "link" ? "tool_copy_link" : kind === "html" ? "tool_copy_html" : "tool_copy_description", { tool_id: id });
      setManual(false);
      setNotice(kind === "link" ? "Länken kopierades." : kind === "html" ? "HTML-länken kopierades." : "Beskrivningen kopierades.");
    } catch {
      setManual(true);
      setNotice("Kopiera den markerade texten med enhetens kopieringskommando.");
      fallback.current?.select();
    }
  }

  const label = kind === "link" ? "Kopiera länk" : kind === "html" ? "Kopiera HTML-länk" : "Kopiera beskrivning";

  return (
    <div className={styles.copyControl}>
      <button type="button" className={styles.button} onClick={() => void copy()}>{label}</button>
      {manual && <input ref={fallback} className={styles.manualCopy} value={value} readOnly aria-label={kind === "link" ? "Länk att kopiera" : kind === "html" ? "HTML-länk att kopiera" : "Beskrivning att kopiera"} />}
      <span role="status" className={notice ? styles.copyFeedback : styles.srOnly}>{notice}</span>
    </div>
  );
}
