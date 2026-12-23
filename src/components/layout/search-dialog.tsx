"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { StoreAvatar } from "@/components/ui/bits";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon, Star, ArrowLeft01Icon, Cancel01Icon, Clock01Icon, Search01Icon } from "@/components/ui/icon";
import { ImageSlot } from "@/components/ui/image-slot";
import { categories, getStore, type Product, type Store, type Surface } from "@/lib/data";
import { cx } from "@/lib/cx";
import { useScrollLock } from "@/lib/scroll-lock";
import { searchProducts, searchStores, words } from "@/lib/search";
import { textureStyle } from "@/lib/texture";
import { fa, faDecimal, toman } from "@/lib/utils";

type Scope = "all" | "products" | "stores";
const scopes: { id: Scope; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "products", label: "محصولات" },
  { id: "stores", label: "فروشگاه‌ها" },
];
const popular = ["پارکت جناغی", "کاشی زلیج", "مرمر", "کاغذ دیواری آرت‌دکو", "وینیل گردویی", "موکت طوسی"];

const KEY = "decov-searches";
const readRecent = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
};

/** Site search. Before anything is typed it offers recent and popular searches, categories, products and stores. */
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [surface, setSurface] = useState<Surface | null>(null);
  const [offers, setOffers] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  useScrollLock(true);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    input.current?.focus();
  }, []);

  const close = () => dialog.current?.close(); // gives the focus back to the button that opened it
  const saveRecent = (list: string[]) => {
    setRecent(list);
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {}
  };
  const typed = q.trim();
  const remember = () => typed && saveRecent([typed, ...recent.filter((x) => x !== typed)].slice(0, 6));
  const leave = () => {
    remember();
    close();
  };

  const query = useDeferredValue(q);
  const terms = useMemo(() => words(query), [query]);
  const narrowed = surface !== null || offers; // these two only mean something for products
  const found = useMemo(() => {
    const p = scope === "stores" ? [] : searchProducts(terms).filter((x) => (!surface || x.surface.includes(surface)) && (!offers || x.oldPrice));
    const s = scope === "products" || narrowed ? [] : searchStores(terms);
    return { products: p, stores: s };
  }, [terms, scope, surface, offers, narrowed]);
  const cats = terms.length && scope === "all" && !narrowed ? categories.filter((c) => terms.every((w) => words(c.name).join(" ").includes(w))) : [];
  const start = !terms.length && scope === "all" && !narrowed;
  const none = !found.products.length && !found.stores.length;

  const url = new URLSearchParams();
  if (typed) url.set("q", typed);
  if (surface) url.set("surface", surface);
  if (offers) url.set("offers", "1");
  const toStores = scope === "stores" || (found.stores.length > 0 && !found.products.length);
  const allHref = toStores ? "/stores" : `/products${url.size ? `?${url}` : ""}`;

  /** Arrow keys walk through whatever is listed; typing goes back to the field. */
  const onKeyDown = (e: React.KeyboardEvent) => {
    const onField = e.target === input.current;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const hits = [...dialog.current!.querySelectorAll<HTMLElement>("[data-hit]")];
      const next = hits.indexOf(document.activeElement as HTMLElement) + (e.key === "ArrowDown" ? 1 : -1);
      e.preventDefault();
      if (next < 0) input.current?.focus();
      else hits[Math.min(next, hits.length - 1)]?.focus();
    } else if (!onField && (e.key.length === 1 || e.key === "Backspace") && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) input.current?.focus();
  };

  const productScope = (fn: () => void) => () => {
    fn();
    if (scope === "stores") setScope("products");
  };
  const search = (text: string) => {
    setQ(text);
    input.current?.focus();
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={onKeyDown}
      aria-label="جستجو در دکووی"
      className="popover m-auto h-[min(42rem,calc(100dvh-2rem))] max-h-none w-[min(52rem,calc(100vw-2rem))] max-w-none animate-modal overflow-hidden rounded-3xl p-0 text-fg backdrop:animate-veil backdrop:bg-bg/60 backdrop:backdrop-blur-md"
    >
      <div className="flex h-full flex-col">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            leave();
            router.push(allHref);
          }}
          className="flex items-center gap-3 border-b border-line ps-5 pe-3"
        >
          <Icon icon={Search01Icon} size={20} className="shrink-0 text-primary" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="جستجوی محصول، فروشگاه یا شهر"
            placeholder="محصول، فروشگاه، شهر…"
            className="h-16 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted focus-visible:outline-none md:text-lg"
          />
          {q && (
            <button type="button" onClick={() => search("")} className="h-8 shrink-0 rounded-lg px-2.5 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-fg">
              پاک کردن
            </button>
          )}
          <button type="button" onClick={close} aria-label="بستن جستجو" className="grid size-10 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg">
            <Icon icon={Cancel01Icon} size={18} />
          </button>
        </form>

        <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-line px-4 py-2.5">
          {scopes.map((s) => (
            <Chip
              key={s.id}
              on={scope === s.id}
              onClick={() => {
                setScope(s.id);
                if (s.id === "stores") {
                  setSurface(null);
                  setOffers(false);
                }
              }}
            >
              {s.label}
            </Chip>
          ))}
          <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-line-strong" />
          <Chip quiet on={surface === "wall"} onClick={productScope(() => setSurface(surface === "wall" ? null : "wall"))}>
            دیوار
          </Chip>
          <Chip quiet on={surface === "floor"} onClick={productScope(() => setSurface(surface === "floor" ? null : "floor"))}>
            کف
          </Chip>
          <Chip quiet on={offers} onClick={productScope(() => setOffers(!offers))}>
            تخفیف‌دار
          </Chip>
        </div>

        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-6 p-4 md:px-5">
            {start ? (
              <>
                {recent.length > 0 && (
                  <Group
                    title="جستجوهای اخیر"
                    action={
                      <button type="button" onClick={() => saveRecent([])} className="text-xs text-muted transition-colors hover:text-fg">
                        پاک کردن همه
                      </button>
                    }
                  >
                    <div className="flex flex-wrap gap-2">
                      {recent.map((r) => (
                        <Term key={r} onClick={() => search(r)} icon>
                          {r}
                        </Term>
                      ))}
                    </div>
                  </Group>
                )}
                <Group title="جستجوهای پرطرفدار">
                  <div className="flex flex-wrap gap-2">
                    {popular.map((r) => (
                      <Term key={r} onClick={() => search(r)}>
                        {r}
                      </Term>
                    ))}
                  </div>
                </Group>
                <Group title="دسته‌بندی‌ها">
                  <ul className="grid grid-cols-2 gap-1 md:grid-cols-4">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link data-hit href={`/products?category=${c.slug}`} onClick={close} className={row}>
                          <ImageSlot id={c.image} alt="" label={false} sizes="48px" className="size-10 shrink-0 rounded-lg" />
                          <span className="truncate text-sm font-medium">{c.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Group>
                <div className="grid gap-6 md:grid-cols-2 md:gap-4">
                  <Group title="محصولات محبوب">
                    <ul>
                      {found.products.slice(0, 4).map((p) => (
                        <ProductHit key={p.id} product={p} terms={terms} onClick={leave} />
                      ))}
                    </ul>
                  </Group>
                  <Group title="فروشگاه‌های محبوب">
                    <ul>
                      {found.stores.slice(0, 4).map((s) => (
                        <StoreHit key={s.slug} store={s} terms={terms} onClick={leave} />
                      ))}
                    </ul>
                  </Group>
                </div>
              </>
            ) : none ? (
              <div className="flex flex-col items-center gap-4 py-6">
                <EmptyState kind="search" title="چیزی پیدا نشد" desc="عبارت کوتاه‌تری بنویس، فیلترها را بردار یا یکی از این‌ها را امتحان کن." className="py-0" />
                <div className="flex flex-wrap justify-center gap-2">
                  {popular.slice(0, 4).map((r) => (
                    <Term
                      key={r}
                      onClick={() => {
                        setScope("all");
                        setSurface(null);
                        setOffers(false);
                        search(r);
                      }}
                    >
                      {r}
                    </Term>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {cats.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {cats.map((c) => (
                      <Link key={c.slug} data-hit href={`/products?category=${c.slug}`} onClick={leave} className="flex h-9 items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 text-sm transition-colors hover:border-line-strong">
                        همهٔ {c.name}
                        <Icon icon={ArrowLeft01Icon} size={14} className="text-muted" />
                      </Link>
                    ))}
                  </div>
                )}
                {found.stores.length > 0 && (
                  <Group title="فروشگاه‌ها" count={found.stores.length}>
                    <ul className="grid md:grid-cols-2 md:gap-x-4">
                      {found.stores.slice(0, scope === "stores" ? undefined : 4).map((s) => (
                        <StoreHit key={s.slug} store={s} terms={terms} onClick={leave} />
                      ))}
                    </ul>
                  </Group>
                )}
                {found.products.length > 0 && (
                  <Group title="محصولات" count={found.products.length}>
                    <ul className="grid md:grid-cols-2 md:gap-x-4">
                      {found.products.slice(0, 14).map((p) => (
                        <ProductHit key={p.id} product={p} terms={terms} onClick={leave} />
                      ))}
                    </ul>
                  </Group>
                )}
              </>
            )}
          </div>
        </div>
        <p role="status" className="sr-only">
          {start ? "" : `${fa(found.products.length)} محصول و ${fa(found.stores.length)} فروشگاه`}
        </p>

        <div className="flex h-13 shrink-0 items-center justify-between gap-3 border-t border-line px-5 text-xs text-muted">
          <span className="hidden items-center gap-4 md:flex">
            <Hint keys="↑ ↓">جابه‌جایی</Hint>
            <Hint keys="Enter">باز کردن</Hint>
            <Hint keys="Esc">بستن</Hint>
          </span>
          <Link href={allHref} onClick={leave} className="ms-auto flex h-9 items-center gap-1 rounded-lg text-sm font-medium text-primary hover:underline">
            {toStores ? "صفحهٔ فروشگاه‌ها" : start || none ? "همهٔ محصولات" : `دیدن هر ${fa(found.products.length)} محصول`}
            <Icon icon={ArrowLeft01Icon} size={16} />
          </Link>
        </div>
      </div>
    </dialog>
  );
}

const row = "flex min-h-14 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:-outline-offset-2";

function Group({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold text-muted">
          {title}
          {count !== undefined && <span className="ms-1.5 font-normal">({fa(count)})</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Chip({ on, quiet, onClick, children }: { on: boolean; quiet?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cx(
        "h-8 shrink-0 rounded-lg border px-3 text-sm transition-colors",
        !on ? "border-transparent text-muted hover:bg-surface-2 hover:text-fg" : quiet ? "border-warning/50 bg-warning/10 text-warning" : "border-line-strong bg-surface-3 text-fg",
      )}
    >
      {children}
    </button>
  );
}

function Term({ icon, onClick, children }: { icon?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex h-9 max-w-full items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 text-sm transition-colors hover:border-line-strong">
      <Icon icon={icon ? Clock01Icon : Search01Icon} size={14} className="shrink-0 text-muted" />
      <span className="truncate">{children}</span>
    </button>
  );
}

function Hint({ keys, children }: { keys: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <kbd dir="ltr" className="rounded-md border border-line-strong bg-surface-2 px-1.5 py-0.5 font-sans">
        {keys}
      </kbd>
      {children}
    </span>
  );
}

/** The name with the typed words picked out. Half-spaces inside a word do not matter. */
function Marked({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return text;
  const esc = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${terms.map((w) => [...w].map(esc).join("\u200c?")).join("|")})`, "gi"));
  return parts.map((p, i) =>
    i % 2 ? (
      <mark key={i} className="bg-transparent text-warning">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

function ProductHit({ product: p, terms, onClick }: { product: Product; terms: string[]; onClick: () => void }) {
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <li className="min-w-0">
      <Link data-hit href={`/products/${p.id}`} onClick={onClick} className={row}>
        <span className="size-11 shrink-0 rounded-lg" style={textureStyle(p.texture, 36)} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-medium">
            <Marked text={p.name} terms={terms} />
          </span>
          <span className="truncate text-xs text-muted">{getStore(p.store)!.name}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="text-xs font-bold">{toman(p.price)}</span>
          {off > 0 && <span className="text-xs font-semibold text-warning">٪{fa(off)} تخفیف</span>}
        </span>
      </Link>
    </li>
  );
}

function StoreHit({ store: s, terms, onClick }: { store: Store; terms: string[]; onClick: () => void }) {
  return (
    <li className="min-w-0">
      <Link data-hit href={`/stores/${s.slug}`} onClick={onClick} className={row}>
        <StoreAvatar store={s} size={44} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-medium">
            <Marked text={s.name} terms={terms} />
          </span>
          <span className="truncate text-xs text-muted">
            <Marked text={s.city} terms={terms} /> · {s.tagline}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold">
          <Star size={13} />
          {faDecimal(s.rating)}
        </span>
      </Link>
    </li>
  );
}
