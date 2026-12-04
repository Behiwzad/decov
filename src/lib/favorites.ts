"use client";

import { useSyncExternalStore } from "react";
import { getProduct } from "./data";
import { toast } from "./cart";

/** Liked products, persisted in localStorage (no accounts yet). */

const KEY = "decov-favorites";
let ids: string[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    ids = (JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]).filter((id) => getProduct(id));
  } catch {
    ids = [];
  }
}
const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  // keep tabs in sync
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};

export function toggleFavorite(id: string, name?: string) {
  load();
  const on = !ids.includes(id);
  ids = on ? [id, ...ids] : ids.filter((x) => x !== id);
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
  listeners.forEach((l) => l());
  if (on) toast("به علاقه‌مندی‌ها اضافه شد", name, { href: "/favorites", action: "مشاهده" });
}

const empty: string[] = [];
export const useFavorites = () => useSyncExternalStore(subscribe, () => ids, () => empty);
export const useIsFavorite = (id: string) => useSyncExternalStore(subscribe, () => ids.includes(id), () => false);
