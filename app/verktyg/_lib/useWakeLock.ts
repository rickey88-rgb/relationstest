
"use client";

import { useEffect } from "react";

export default function useWakeLock(running: boolean) {
  useEffect(() => {
    if (!running || !navigator.wakeLock) return;
    let active = true;
    let requesting = false;
    let lock: WakeLockSentinel | null = null;

    async function keepAwake() {
      if (!active || requesting || document.visibilityState !== "visible" || (lock && !lock.released)) return;
      requesting = true;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (active && document.visibilityState === "visible") lock = next;
        else await next.release();
      } catch { /* The timestamp remains accurate if the browser cannot keep the screen awake. */ }
      finally { requesting = false; }
    }

    void keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    window.addEventListener("focus", keepAwake);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", keepAwake);
      window.removeEventListener("focus", keepAwake);
      if (lock && !lock.released) void lock.release().catch(() => {});
    };
  }, [running]);
}
