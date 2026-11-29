"use client";

import { useMemo, useSyncExternalStore } from "react";
import { emptyWorkspace, MAX_BACKUP_BYTES, readWorkspace, type PlannerKind, type Workspace } from "./model";

type Snapshot = { workspace: Workspace; canUndo: boolean; problem: "" | "read" | "write" };
const storageKey = (kind: PlannerKind) => `rv_planner_v1:${kind}`;

function workspaceStore(kind: PlannerKind) {
  const initial: Snapshot = { workspace: emptyWorkspace(kind), canUndo: false, problem: "" };
  let latest: Snapshot | undefined;
  let previous: Workspace | undefined;
  const listeners = new Set<() => void>();

  function getSnapshot(): Snapshot {
    if (latest) return latest;
    if (typeof window === "undefined") return initial;
    try {
      const raw = localStorage.getItem(storageKey(kind));
      latest = raw && raw.length <= MAX_BACKUP_BYTES
        ? { ...initial, workspace: readWorkspace(raw, kind) }
        : raw ? { ...initial, problem: "read" } : initial;
    } catch { latest = { ...initial, problem: "read" }; }
    return latest;
  }

  function notify() { for (const listener of listeners) listener(); }

  function write(workspace: Workspace) {
    let problem: Snapshot["problem"] = "";
    try { localStorage.setItem(storageKey(kind), JSON.stringify(workspace)); }
    catch { problem = "write"; }
    latest = { workspace, canUndo: Boolean(previous), problem };
    notify();
  }

  function storage(event: StorageEvent) {
    if (event.key !== null && event.key !== storageKey(kind)) return;
    latest = undefined;
    previous = undefined;
    notify();
  }

  return {
    subscribe(listener: () => void) {
      if (!listeners.size) window.addEventListener("storage", storage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) window.removeEventListener("storage", storage);
      };
    },
    getSnapshot,
    getServerSnapshot: () => initial,
    change(transform: (workspace: Workspace) => Workspace, undoable = true) {
      const { workspace } = getSnapshot();
      const next = transform(workspace);
      if (next === workspace) return;
      if (undoable) previous = workspace;
      write(next);
    },
    undo() {
      if (!previous) return;
      const workspace = previous;
      previous = undefined;
      write(workspace);
    },
  };
}

export function useWorkspace(kind: PlannerKind) {
  const store = useMemo(() => workspaceStore(kind), [kind]);
  return { ...useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot), change: store.change, undo: store.undo };
}

export function downloadLocal(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
