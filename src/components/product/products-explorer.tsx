"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useScrollLock } from "@/lib/scroll-lock";
import { MotionProductCard } from "./motion-product-card";
import { categories, products, stores, type CategorySlug, type Surface } from "@/lib/data";
import { cn, fa, faCompact } from "@/lib/utils";
import { Icon, Search01Icon, DiscountTag01Icon, FilterHorizontalIcon, Cancel01Icon, AiMagicIcon, Tick02Icon } from "@/components/ui/icon";
import { PlanBadge, StoreAvatar } from "@/components/ui/bits";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { searchProducts, words } from "@/lib/search";
import { textureStyle } from "@/lib/texture";
import { Button } from "@/components/ui/button";

const SORTS = ["popular", "cheap", "expensive", "new"] as const;
type Sort = (typeof SORTS)[number];

const STEP = 50_000;
const PMIN = Math.floor(Math.min(...products.map((p) => p.price)) / STEP) * STEP;
const PMAX = Math.ceil(Math.max(...products.map((p) => p.price)) / STEP) * STEP;

/**
 * Next keeps visited routes alive (React Activity), so the explorer's state
 * would survive a navigation to /products?category=x. Keying it by the URL's
 * filters re-mounts it whenever a link brings new filters.
 */
export function ProductsExplorer() {
  const params = useSearchParams();
  const cat = params.get("category");
  const valid = categories.some((c) => c.slug === cat) ? (cat as CategorySlug) : null;
  const sort = params.get("sort");
  const wanted = params.get("surface");
  return (
    <Explorer
      key={params.toString()}
      initialCat={valid}
      initialQuery={params.get("q") ?? ""}
      initialOffers={params.get("offers") === "1"}
      initialSurface={wanted === "wall" || wanted === "floor" ? wanted : "all"}
      initialSort={SORTS.includes(sort as Sort) ? (sort as Sort) : "popular"}
    />
  );
}

function Explorer({ initialCat, initialQuery, initialOffers, initialSurface, initialSort }: { initialCat: CategorySlug | null; initialQuery: string; initialOffers: boolean; initialSurface: Surface | "all"; initialSort: Sort }) {
  const [q, setQ] = useState(initialQuery);
  const [offers, setOffers] = useState(initialOffers);
  const [cats, setCats] = useState<CategorySlug[]>(initialCat ? [initialCat] : []);
  const [surface, setSurface] = useState<Surface | "all">(initialSurface);
  const [storeSel, setStoreSel] = useState<string[]>([]);
  const [aiOnly, setAiOnly] = useState(false);
  const [range, setRange] = useState<[number, number]>([PMIN, PMAX]);
  const priced = range[0] > PMIN || range[1] < PMAX;
  const [sort, setSort] = useState<Sort>(initialSort);
  const [panel, setPanel] = useState(false);
  useScrollLock(panel);
  const [open, setOpen] = useState(true);
  const results = useRef<HTMLDivElement>(null);

  const panelBox = useRef<HTMLElement>(null);

  /**
   * The columns change once, then everything on screen glides from where it was to where it is now.
   * Only transforms and opacity are animated, so the grid is not laid out again on every frame.
   */
  const togglePanel = (next: boolean) => {
    const root = results.current;
    const side = panelBox.current;
    if (!root || !side || matchMedia("(prefers-reduced-motion: reduce)").matches) return setOpen(next);

    const items = [...root.querySelectorAll<HTMLElement>("article, [data-glide]")];
    const onScreen = (r: DOMRect) => r.bottom > 0 && r.top < innerHeight;
    const before = items.map((el) => el.getBoundingClientRect());
    const sideBefore = side.getBoundingClientRect();
    flushSync(() => setOpen(next));

    const timing = { duration: 420, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
    const after = items.map((el) => el.getBoundingClientRect());
    items.forEach((el, i) => {
      const a = before[i];
      const b = after[i];
      if (!b.width || (!onScreen(a) && !onScreen(b))) return;
      const from = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
      el.animate([{ transformOrigin: "0 0", transform: from }, { transformOrigin: "0 0", transform: "none" }], timing);
    });

    const shown = { opacity: 1, visibility: "visible" };
    const away = { opacity: 0, visibility: "visible" };
    const y = next ? 0 : sideBefore.top - side.getBoundingClientRect().top; // stay level with the screen while leaving
    side.animate(
      next
        ? [{ ...away, transform: "translateX(60%)" }, { ...shown, transform: "none" }]
        : [{ ...shown, transform: `translateY(${y}px)` }, { ...away, transform: `translate(60%, ${y}px)` }],
      timing,
    );
  };

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const list = useMemo(() => {
    const terms = words(q);
    const hits = terms.length ? new Set(searchProducts(terms)) : null; // the same matching as the site search
    let l = products.filter((p) => {
      const st = stores.find((s) => s.slug === p.store)!;
      if (hits && !hits.has(p)) return false;
      if (offers && !p.oldPrice) return false;
      if (cats.length && !cats.includes(p.category)) return false;
      if (surface !== "all" && !p.surface.includes(surface)) return false;
      if (storeSel.length && !storeSel.includes(p.store)) return false;
      if (aiOnly && st.plan === "starter") return false;
      if (p.price < range[0] || p.price > range[1]) return false;
      return true;
    });
    l = [...l].sort((a, b) =>
      sort === "cheap" ? a.price - b.price : sort === "expensive" ? b.price - a.price : sort === "new" ? Number(!!b.isNew) - Number(!!a.isNew) : b.reviews - a.reviews,
    );
    return l;
  }, [q, offers, cats, surface, storeSel, aiOnly, range, sort]);

  const activeCount = cats.length + storeSel.length + (surface !== "all" ? 1 : 0) + (aiOnly ? 1 : 0) + (offers ? 1 : 0) + (priced ? 1 : 0);
  const reset = () => {
    setCats([]);
    setStoreSel([]);
    setSurface("all");
    setAiOnly(false);
    setOffers(false);
    setRange([PMIN, PMAX]);
    setQ("");
  };

  // price histogram: how many products sit in each price band (bars inside the range are highlighted)
  const BINS = 24;
  const bins = Array.from({ length: BINS }, (_, i) => {
    const lo = PMIN + (i * (PMAX - PMIN)) / BINS;
    const hi = lo + (PMAX - PMIN) / BINS;
    return { lo, hi, n: products.filter((p) => p.price >= lo && (p.price < hi || (i === BINS - 1 && p.price <= hi))).length };
  });
  const peak = Math.max(...bins.map((b) => b.n), 1);
  const inRange = products.filter((p) => p.price >= range[0] && p.price <= range[1]).length;

  const filters = (
    <div className="flex flex-col divide-y divide-line">
      <label className="flex cursor-pointer items-center gap-2.5 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning">
          <Icon icon={DiscountTag01Icon} size={18} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-bold">فقط تخفیف‌دارها</span>
          <span className="text-xs text-muted">{fa(products.filter((p) => p.oldPrice).length)} محصول</span>
        </span>
        <Switch on={offers} onChange={setOffers} />
      </label>
      <FilterGroup title="سطح" summary={surface === "all" ? undefined : surface === "wall" ? "دیوار" : "کف"}>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
          {(["all", "wall", "floor"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSurface(s)}
              className={cn("relative flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm transition-colors", surface === s ? "font-semibold text-fg" : "text-muted hover:text-fg")}
            >
              {surface === s && <motion.span layoutId="surf" className="absolute inset-0 rounded-lg bg-surface ring-1 ring-line" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              {s !== "all" && <span className={cn("relative size-2 rounded-full", s === "wall" ? "bg-primary" : "bg-accent")} />}
              <span className="relative">{s === "all" ? "همه" : s === "wall" ? "دیوار" : "کف"}</span>
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="دسته‌بندی" summary={cats.length ? `${fa(cats.length)} مورد` : undefined}>
        <div className="flex flex-col gap-1">
          {categories.map((c) => {
            const on = cats.includes(c.slug);
            const sample = products.find((p) => p.category === c.slug)!;
            const n = products.filter((p) => p.category === c.slug).length;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCats(toggle(cats, c.slug))}
                className={cn(
                  "group flex min-w-0 items-center gap-3 rounded-xl p-1.5 pe-2.5 text-start text-sm transition-colors",
                  on ? "bg-primary-soft font-semibold text-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <span className="relative size-8 shrink-0 overflow-hidden rounded-lg ring-1 ring-inset ring-line">
                  <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-125" style={textureStyle(sample.texture, 28)} />
                  <motion.span initial={false} animate={{ opacity: on ? 1 : 0 }} className="absolute inset-0 grid place-items-center bg-primary/75 text-white">
                    <Icon icon={Tick02Icon} size={14} strokeWidth={3} />
                  </motion.span>
                </span>
                <span className="min-w-0 flex-1 truncate" title={c.name}>
                  {c.name}
                </span>
                <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-xs", on ? "bg-primary-solid text-white" : "bg-surface-2 text-subtle")}>{fa(n)}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="قیمت" summary={priced ? `${fa(inRange)} محصول` : undefined}>
        <p className="-mt-1 text-xs text-subtle">هر ستون = تعداد محصول در آن بازه قیمت</p>
        <div className="px-2.5">
          <div className="flex h-14 items-end gap-[2px]" dir="ltr">
            {bins.map((b, i) => {
              const on = b.hi > range[0] && b.lo < range[1];
              return (
                <span
                  key={i}
                  title={`${fa(b.n)} محصول`}
                  className={cn("flex-1 rounded-t-[3px] transition-colors duration-300", b.n === 0 ? "bg-surface-2" : on ? "bg-primary" : "bg-surface-3")}
                  style={{ height: b.n ? `${18 + (b.n / peak) * 82}%` : "6%" }}
                />
              );
            })}
          </div>
          <div className="mt-2.5">
            <DualRange min={PMIN} max={PMAX} step={STEP} value={range} onChange={setRange} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(["از", "تا"] as const).map((l, i) => (
            <span key={l} className="flex flex-col rounded-xl border border-line px-3 py-2">
              <span className="text-2xs text-subtle">{l}</span>
              <span className="text-sm font-bold">
                {faCompact(range[i])} <span className="text-2xs font-normal text-muted">تومان</span>
              </span>
            </span>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="فروشگاه" summary={storeSel.length ? `${fa(storeSel.length)} مورد` : undefined} defaultOpen={false}>
        <div className="flex flex-col gap-0.5">
          {stores.map((s) => (
            <Check
              key={s.slug}
              checked={storeSel.includes(s.slug)}
              onChange={() => setStoreSel(toggle(storeSel, s.slug))}
              count={products.filter((p) => p.store === s.slug).length}
              label={
                <span className="flex min-w-0 items-center gap-2">
                  <StoreAvatar store={s} size={22} />
                  <span className="truncate">{s.name}</span>
                  <PlanBadge plan={s.plan} compact />
                </span>
              }
            />
          ))}
        </div>
      </FilterGroup>

      <div className="pt-5">
        <label className="relative flex cursor-pointer items-center justify-between gap-1.5 overflow-hidden rounded-2xl bg-primary-deep px-2.5 py-3 text-white">
          <span aria-hidden className="absolute -end-6 -top-6 size-20 rounded-full bg-primary/50 blur-2xl" />
          <span className="relative flex min-w-0 flex-col gap-0.5 whitespace-nowrap">
            <span className="flex items-center gap-1 text-sm font-semibold">
              <Icon icon={AiMagicIcon} size={16} />
              فقط قابل امتحان در اتاق
            </span>
            <span className="text-xs text-white/75">محصولات فروشگاه‌های پرو و ویژه</span>
          </span>
          <Switch on={aiOnly} onChange={setAiOnly} />
        </label>
      </div>
    </div>
  );

  return (
    <div className={cn("relative grid gap-8", open && "lg:grid-cols-[292px_1fr]")}>
      <aside ref={panelBox} className={cn("hidden h-fit lg:block", open ? "sticky top-24" : "invisible absolute start-0 top-0")}>
        <div className="flex max-h-[calc(100dvh-7rem)] w-[292px] flex-col overflow-hidden rounded-3xl panel">
          <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
            <span className="flex items-center gap-2 text-sm font-bold">
              <Icon icon={FilterHorizontalIcon} size={18} />
              فیلترها
              {activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-lg bg-primary-solid px-1.5 text-2xs text-white">{fa(activeCount)}</span>}
            </span>
            <span className="flex items-center gap-1">
              {activeCount > 0 && (
                <button type="button" onClick={reset} className="rounded-lg px-2 py-1 text-xs font-medium text-primary hover:bg-primary-soft">
                  پاک کردن
                </button>
              )}
              <button type="button" onClick={() => togglePanel(false)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg" aria-label="بستن پنل فیلتر" title="بستن پنل">
                <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <rect x="2.5" y="3.5" width="15" height="13" rx="3" />
                  <path d="M12.5 3.5v13M8 8l-2 2 2 2" strokeLinecap="square" strokeLinejoin="miter" />
                </svg>
              </button>
            </span>
          </div>
          <div className="scroll-thin overflow-y-auto px-5 pb-5">{filters}</div>
        </div>
      </aside>

      <div ref={results} className="flex min-w-0 flex-col gap-4">
        {/* toolbar */}
        <div data-glide className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon icon={Search01Icon} size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="جستجوی محصول یا فروشگاه…"
              className="h-12 w-full rounded-2xl panel ps-11 pe-4 text-sm transition-[border-color,box-shadow] placeholder:text-subtle focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>
          <div className="flex gap-2">
            {!open && (
              <Button variant="outline" className="hidden h-12 rounded-2xl lg:inline-flex" onClick={() => togglePanel(true)}>
                <Icon icon={FilterHorizontalIcon} size={18} />
                فیلترها
                {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary-solid text-2xs text-white">{fa(activeCount)}</span>}
              </Button>
            )}
            <Select
              value={sort}
              onChange={setSort}
              label="مرتب‌سازی"
              className="flex-1 sm:w-48 sm:flex-none"
              icon={
                <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <path d="M3 5h14M5.5 10h9M8 15h4" />
                </svg>
              }
              options={[
                { value: "popular", label: "محبوب‌ترین" },
                { value: "new", label: "جدیدترین" },
                { value: "cheap", label: "ارزان‌ترین" },
                { value: "expensive", label: "گران‌ترین" },
              ]}
            />
            <Button variant="outline" className="h-12 rounded-2xl lg:hidden" onClick={() => setPanel(true)}>
              <Icon icon={FilterHorizontalIcon} size={18} />
              فیلترها
              {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary-solid text-2xs text-white">{fa(activeCount)}</span>}
            </Button>
          </div>
        </div>

        <div className="flex min-h-8 flex-wrap items-center gap-2">
          <span className="text-sm text-muted">
            <span className="font-bold text-fg">{fa(list.length)}</span> محصول
          </span>
          <button
            type="button"
            aria-pressed={offers}
            onClick={() => setOffers(!offers)}
            className={cn("flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors", offers ? "border-warning/50 bg-warning/10 text-warning" : "border-line-strong text-fg hover:bg-surface-2")}
          >
            <Icon icon={offers ? Tick02Icon : DiscountTag01Icon} size={15} />
            تخفیف‌دارها
          </button>
          <AnimatePresence>
            {cats.map((c) => (
              <Chip key={c} onRemove={() => setCats(cats.filter((x) => x !== c))}>
                {categories.find((x) => x.slug === c)!.name}
              </Chip>
            ))}
            {storeSel.map((s) => (
              <Chip key={s} onRemove={() => setStoreSel(storeSel.filter((x) => x !== s))}>
                {stores.find((x) => x.slug === s)!.name}
              </Chip>
            ))}
          </AnimatePresence>
          {activeCount > 0 && (
            <button type="button" onClick={reset} className="text-xs font-medium text-primary hover:underline">
              پاک کردن همه
            </button>
          )}
        </div>

        {list.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((p) => (
                <MotionProductCard key={p.id} product={p} layoutDependency={list} />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <EmptyState kind="search" title="محصولی پیدا نشد" desc="هیچ محصولی با این فیلترها جور نشد. فیلترها را کمتر کن یا عبارت دیگری جستجو کن." className="rounded-3xl border border-dashed border-line-strong">
            <Button variant="outline" onClick={reset}>
              پاک کردن فیلترها
            </Button>
          </EmptyState>
        )}
      </div>

      {/* mobile filter sheet */}
      <AnimatePresence>
        {panel && (
          <>
            <motion.div className="fixed inset-0 z-(--z-overlay) bg-black/40 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPanel(false)} />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-(--z-modal) flex max-h-[85dvh] flex-col rounded-t-3xl bg-surface lg:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-line-strong" />
              <div className="flex items-center justify-between px-5 py-4">
                <h3 className="font-bold">فیلترها</h3>
                <button type="button" onClick={() => setPanel(false)} className="grid size-9 place-items-center rounded-full bg-surface-2" aria-label="بستن">
                  <Icon icon={Cancel01Icon} size={18} />
                </button>
              </div>
              <div className="scroll-thin overflow-y-auto px-5 pb-4">{filters}</div>
              <div className="flex gap-2 border-t border-line p-4">
                <Button variant="outline" className="flex-1" onClick={reset}>
                  پاک کردن
                </Button>
                <Button className="flex-[2]" onClick={() => setPanel(false)}>
                  نمایش {fa(list.length)} محصول
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterGroup({ title, summary, defaultOpen = true, children }: { title: string; summary?: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="py-5 first:pt-4">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 text-start" aria-expanded={open}>
        <h4 className="flex-1 text-sm font-bold text-fg">{title}</h4>
        {summary && <span className="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">{summary}</span>}
        <span className={cn("grid size-6 place-items-center rounded-lg text-muted transition-transform duration-300", !open && "rotate-90")}>
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden>
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="flex flex-col gap-3 pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Check({ checked, onChange, label, count }: { checked: boolean; onChange: () => void; label: React.ReactNode; count?: number }) {
  return (
    <button type="button" onClick={onChange} className="flex items-center gap-3 rounded-lg px-1.5 py-2 text-start text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg">
      <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-[6px] border transition", checked ? "border-primary bg-primary-solid text-white" : "border-line-strong bg-surface")}>
        <motion.span initial={false} animate={{ scale: checked ? 1 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}>
          <Icon icon={Tick02Icon} size={12} strokeWidth={3} />
        </motion.span>
      </span>
      <span className={cn("flex-1", checked && "font-medium text-fg")}>{label}</span>
      {count !== undefined && <span className="text-xs text-subtle">{fa(count)}</span>}
    </button>
  );
}

function Chip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="inline-flex h-8 items-center gap-1.5 rounded-full panel pe-1.5 ps-3 text-xs"
    >
      {children}
      <button type="button" onClick={onRemove} className="grid size-5 place-items-center rounded-full text-subtle hover:bg-surface-2 hover:text-fg" aria-label="حذف فیلتر">
        <Icon icon={Cancel01Icon} size={12} />
      </button>
    </motion.span>
  );
}

export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={(e) => {
        e.preventDefault();
        onChange(!on);
      }}
      className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-primary" : "bg-line-strong")}
    >
      <motion.span
        className="absolute top-0.5 size-5 rounded-full bg-white shadow"
        animate={{ insetInlineStart: on ? 18 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      />
    </button>
  );
}

/** Two-thumb range slider (min + max) built from two overlapping native ranges. */
function DualRange({ min, max, step, value, onChange }: { min: number; max: number; step: number; value: [number, number]; onChange: (v: [number, number]) => void }) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="relative h-6" dir="ltr">
      <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-3" />
      <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary" style={{ left: `${pct(value[0])}%`, right: `${100 - pct(value[1])}%` }} />
      <input
        type="range"
        aria-label="حداقل قیمت"
        min={min}
        max={max}
        step={step}
        value={value[0]}
        onChange={(e) => onChange([Math.min(+e.target.value, value[1] - step), value[1]])}
        className="range-dual"
        style={{ zIndex: value[0] > max - (max - min) * 0.1 ? 5 : 3 }}
      />
      <input
        type="range"
        aria-label="حداکثر قیمت"
        min={min}
        max={max}
        step={step}
        value={value[1]}
        onChange={(e) => onChange([value[0], Math.max(+e.target.value, value[0] + step)])}
        className="range-dual"
        style={{ zIndex: 4 }}
      />
    </div>
  );
}
