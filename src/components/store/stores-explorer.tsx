"use client";

import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { StoreCard } from "./store-card";
import { categories, cities, stores, type CategorySlug } from "@/lib/data";
import { fa } from "@/lib/utils";
import { Icon, Search01Icon, Location01Icon } from "@/components/ui/icon";
import { ScrollTabs } from "@/components/ui/scroll-tabs";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

const Card = memo(StoreCard);

/**
 * Every card stays mounted and the filter only hides it, so a tab answers in one frame.
 * Cards that stay glide to their new place and new ones fade in, on the compositor only.
 */
function StoreGrid({ shown }: { shown: Set<string> }) {
  const grid = useRef<HTMLDivElement>(null);
  const last = useRef<{ width: number; at: Map<string, { x: number; y: number }> } | null>(null);

  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const at = new Map<string, { x: number; y: number }>();
    const cards = [...el.children] as HTMLElement[];
    for (const c of cards) if (!c.hidden) at.set(c.dataset.slug!, { x: c.offsetLeft, y: c.offsetTop });
    const before = last.current;
    last.current = { width: el.clientWidth, at };
    if (!before || before.width !== el.clientWidth || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const c of cards) {
      const now = at.get(c.dataset.slug!);
      if (!now) continue;
      const old = before.at.get(c.dataset.slug!);
      if (!old) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
      else if (old.x !== now.x || old.y !== now.y)
        c.animate([{ transform: `translate(${old.x - now.x}px, ${old.y - now.y}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  }, [shown]);

  return (
    <div ref={grid} className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {stores.map((s) => (
        <div key={s.slug} data-slug={s.slug} hidden={!shown.has(s.slug)}>
          <Card store={s} />
        </div>
      ))}
    </div>
  );
}

export function StoresExplorer() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("all");
  const [cat, setCat] = useState<CategorySlug | "all">("all");

  const list = useMemo(
    () =>
      stores.filter(
        (s) =>
          (!q || (s.name + s.tagline).includes(q.trim())) &&
          (city === "all" || s.city === city) &&
          (cat === "all" || s.categories.includes(cat)),
      ),
    [q, city, cat],
  );
  const shown = useMemo(() => new Set(list.map((s) => s.slug)), [list]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Icon icon={Search01Icon} size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="نام فروشگاه را جستجو کن…"
            className="h-12 w-full rounded-2xl panel ps-11 pe-4 text-sm transition-[border-color,box-shadow] placeholder:text-subtle focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>
        <Select
          value={city}
          onChange={setCity}
          label="شهر"
          icon={<Icon icon={Location01Icon} size={18} />}
          className="md:w-56"
          options={[{ value: "all", label: "همه شهرها" }, ...cities.map((c) => ({ value: c, label: c, hint: `${fa(stores.filter((s) => s.city === c).length)} فروشگاه` }))]}
        />
      </div>

      <ScrollTabs label="دسته‌بندی" value={cat} onChange={setCat} tabs={[{ id: "all" as const, name: "همه" }, ...categories.map((c) => ({ id: c.slug, name: c.name }))]} />

      <p className="text-sm text-muted">
        <span className="font-bold text-fg">{fa(list.length)}</span> فروشگاه
      </p>

      <StoreGrid shown={shown} />
      {!list.length && (
        <EmptyState kind="store" title="فروشگاهی با این مشخصات پیدا نشد" desc="شهر یا دسته‌بندی دیگری را امتحان کن، یا عبارت جستجو را کوتاه‌تر بنویس." className="rounded-3xl border border-dashed border-line-strong">
          <Button
            variant="outline"
            onClick={() => {
              setQ("");
              setCity("all");
              setCat("all");
            }}
          >
            پاک کردن فیلترها
          </Button>
        </EmptyState>
      )}
    </div>
  );
}
