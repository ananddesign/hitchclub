"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WeddingProject } from "./types";

/**
 * Persistence boundary. V0 ships an IndexedDB implementation (projects carry
 * image data URLs, which outgrow localStorage quickly). Swap in an HTTP-backed
 * repository later without touching the UI.
 */
export interface ProjectRepository {
  list(): Promise<WeddingProject[]>;
  get(id: string): Promise<WeddingProject | null>;
  save(p: WeddingProject): Promise<void>;
  remove(id: string): Promise<void>;
}

const DB = "shaadi-posters";
const STORE = "projects";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        req.onsuccess = () => resolve(req.result as T);
        req.onerror = () => reject(req.error);
      }),
  );
}

export const idbRepository: ProjectRepository = {
  list: async () =>
    (await tx<WeddingProject[]>("readonly", (s) => s.getAll())).sort((a, b) => b.updatedAt - a.updatedAt),
  get: async (id) => (await tx<WeddingProject | undefined>("readonly", (s) => s.get(id))) ?? null,
  save: async (p) => void (await tx("readwrite", (s) => s.put(p))),
  remove: async (id) => void (await tx("readwrite", (s) => s.delete(id))),
};

export const repo: ProjectRepository = idbRepository;

export type SaveState = "idle" | "saving" | "saved" | "error";

/** Loads a project and autosaves every change (debounced). */
export function useProject(id: string) {
  const [project, setProject] = useState<WeddingProject | null>(null);
  const [missing, setMissing] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<WeddingProject | null>(null);

  useEffect(() => {
    let alive = true;
    repo.get(id).then((p) => {
      if (!alive) return;
      if (p) {
        // A generation that was in flight when the page closed can't resume: surface it as retryable.
        const fixed = p.concepts.some((c) => c.status === "pending")
          ? { ...p, concepts: p.concepts.map((c) => (c.status === "pending" ? { ...c, status: "error" as const, error: "Generation was interrupted. Retry to finish it." } : c)) }
          : p;
        latest.current = fixed;
        setProject(fixed);
      } else setMissing(true);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!latest.current) return;
    setSaveState("saving");
    try {
      await repo.save(latest.current);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const update = useCallback(
    (fn: (p: WeddingProject) => WeddingProject) => {
      setProject((prev) => {
        if (!prev) return prev;
        const next = { ...fn(prev), updatedAt: Date.now() };
        latest.current = next;
        return next;
      });
      setSaveState("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, 400);
    },
    [flush],
  );

  useEffect(() => {
    const onHide = () => void flush();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      if (timer.current) void flush();
    };
  }, [flush]);

  return { project, missing, update, saveState, flush };
}
