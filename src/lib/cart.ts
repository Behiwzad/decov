"use client";

import { useSyncExternalStore } from "react";
import { getProduct, getStore, type Product, type Store } from "./data";

/** Tiny client store for cart + toasts (no backend yet). The cart persists in localStorage. */

export type CartLine = { id: string; qty: number };
type Toast = { id: number; title: string; desc?: string; href?: string; action?: string };

const KEY = "decov-cart";
let cart: CartLine[] = [];
let toasts: Toast[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartLine[];
    cart = raw.filter((l) => getProduct(l.id) && l.qty > 0);
  } catch {
    cart = [];
  }
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {}
}
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
};
const commit = (next: CartLine[]) => {
  cart = next;
  save();
  emit();
};

export function addToCart(id: string, qty = 1, name?: string, quiet = false) {
  load();
  const line = cart.find((l) => l.id === id);
  commit(line ? cart.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...cart, { id, qty }]);
  if (!quiet) toast("به سبد خرید اضافه شد", name, { href: "/cart", action: "مشاهده سبد" });
}
export const setQty = (id: string, qty: number) => commit(qty <= 0 ? cart.filter((l) => l.id !== id) : cart.map((l) => (l.id === id ? { ...l, qty } : l)));
export const removeFromCart = (id: string) => commit(cart.filter((l) => l.id !== id));
export const clearCart = () => commit([]);

export function toast(title: string, desc?: string, link?: { href: string; action: string }) {
  const t = { id: Date.now() + Math.random(), title, desc, ...link };
  toasts = [...toasts, t];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    emit();
  }, 3600);
}

const empty: never[] = [];
export const useCartCount = () => useSyncExternalStore(subscribe, () => cart.reduce((s, l) => s + l.qty, 0), () => 0);
export const useCartLines = () => useSyncExternalStore(subscribe, () => cart, () => empty as CartLine[]);
export const useToasts = () => useSyncExternalStore(subscribe, () => toasts, () => empty as Toast[]);

/* ───────────── pricing rules (mock) ───────────── */

export const FREE_SHIPPING = 5_000_000;
export const SHIPPING_FEE = 350_000;

export type StoreGroup = { store: Store; items: { product: Product; qty: number; total: number; saved: number }[]; subtotal: number; shipping: number };

/** Groups lines per store: every store ships its own parcel. */
export function groupCart(lines: CartLine[]) {
  const map = new Map<string, StoreGroup>();
  for (const l of lines) {
    const product = getProduct(l.id);
    if (!product) continue;
    const store = getStore(product.store)!;
    const g = map.get(store.slug) ?? { store, items: [], subtotal: 0, shipping: 0 };
    const total = product.price * l.qty;
    g.items.push({ product, qty: l.qty, total, saved: product.oldPrice ? (product.oldPrice - product.price) * l.qty : 0 });
    g.subtotal += total;
    map.set(store.slug, g);
  }
  const groups = [...map.values()].map((g) => ({ ...g, shipping: g.subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE }));
  const subtotal = groups.reduce((s, g) => s + g.subtotal, 0);
  const shipping = groups.reduce((s, g) => s + g.shipping, 0);
  const saved = groups.reduce((s, g) => s + g.items.reduce((a, i) => a + i.saved, 0), 0);
  return { groups, subtotal, shipping, saved, total: subtotal + shipping, count: lines.reduce((s, l) => s + l.qty, 0) };
}
