import { getCategory, getStore, products, stores, type Product, type Store } from "./data";
import { normalizeFa } from "./utils";

/** Catalogue search: every word must appear somewhere, in any order. Names count most. */

const clean = (s: string) => normalizeFa(s).toLowerCase().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
export const words = (q: string) => clean(q).split(" ").filter(Boolean);

type Entry<T> = { item: T; name: string; text: string; weight: number };
let index: { products: Entry<Product>[]; stores: Entry<Store>[] } | undefined;

const getIndex = () =>
  (index ??= {
    products: products.map((p) => {
      const s = getStore(p.store)!;
      return { item: p, name: clean(p.name), text: clean([p.name, getCategory(p.category)!.name, s.name, s.city, p.finish, p.size].join(" ")), weight: p.reviews };
    }),
    stores: stores.map((s) => ({
      item: s,
      name: clean(s.name),
      text: clean([s.name, s.tagline, s.city, ...s.categories.map((c) => getCategory(c)!.name)].join(" ")),
      weight: s.followers,
    })),
  });

function find<T>(entries: Entry<T>[], terms: string[]) {
  const rank = (e: Entry<T>) => terms.reduce((n, w) => n + (e.name.startsWith(w) ? 3 : e.name.includes(` ${w}`) ? 2 : e.name.includes(w) ? 1 : 0), 0);
  return entries
    .filter((e) => terms.every((w) => e.text.includes(w)))
    .map((e) => ({ e, r: rank(e) }))
    .sort((a, b) => b.r - a.r || b.e.weight - a.e.weight)
    .map((x) => x.e.item);
}

export const searchProducts = (terms: string[]) => find(getIndex().products, terms);
export const searchStores = (terms: string[]) => find(getIndex().stores, terms);
