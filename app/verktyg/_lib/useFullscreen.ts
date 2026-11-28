
"use client";

import { useEffect, useState, type RefObject } from "react";

export default function useFullscreen(panel: RefObject<HTMLElement | null>, toggleButton: RefObject<HTMLButtonElement | null>) {
  const [mode, setMode] = useState<"off" | "native" | "window">("off");


  useEffect(() => {
    const sync = () => {
      const isFullscreen = document.fullscreenElement === panel.current && Boolean(panel.current);
      setMode((current) => isFullscreen ? "native" : current === "native" ? "off" : current);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [panel]);

  useEffect(() => {
    const target = panel.current;
    if (mode !== "window" || !target) return;
    const button = toggleButton.current;
    const previousOverflow = document.body.style.overflow;
    const surroundings: HTMLElement[] = [];
    document.body.style.overflow = "hidden";
    for (let node: HTMLElement | null = target; node?.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.setAttribute("inert", "");
          surroundings.push(sibling);
        }
      }
      if (node.parentElement === document.body) break;
    }
    button?.focus();
    const leave = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMode("off");
      }
    };
    document.addEventListener("keydown", leave);
    return () => {
      surroundings.forEach((element) => element.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", leave);
      if (target.isConnected) button?.focus();
    };
  }, [mode, panel, toggleButton]);

  async function toggle() {
    if (mode === "window") {
      setMode("off");
      return;
    }
    if (mode === "native") {
      try { await document.exitFullscreen(); } catch { /* Escape can also close native fullscreen. */ }
      return;
    }
    if (document.fullscreenEnabled && panel.current?.requestFullscreen) {
      try {
        await panel.current.requestFullscreen();
        setMode("native");
        return;
      } catch { /* Use the window-sized view when native fullscreen is blocked. */ }
    }
    setMode("window");
  }

  return { mode, toggle };
}
