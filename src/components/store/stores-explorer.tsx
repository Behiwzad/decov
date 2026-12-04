"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { StoreCard } from "./store-card";
import { categories, cities, stores, type CategorySlug } from "@/lib/data";
import { cn, fa } from "@/lib/utils";
import { Icon, Search01Icon, Location01Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Icon icon={Search01Icon} size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="نام فروشگاه را جستجو کن…"
            className="h-12 w-full rounded-2xl border border-line bg-surface ps-11 pe-4 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-primary focus:ring-4 focus:ring-primary/10"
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

      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {[{ slug: "all" as const, name: "همه" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCat(c.slug)}
            className={cn("relative h-9 shrink-0 rounded-full px-4 text-[13px] transition-colors", cat === c.slug ? "text-bg" : "border border-line bg-surface text-muted hover:text-fg")}
          >
            {cat === c.slug && <motion.span layoutId="store-cat" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{c.name}</span>
          </button>
        ))}
      </div>

      <p className="text-sm text-muted">
        <span className="font-bold text-fg">{fa(list.length)}</span> فروشگاه
      </p>

      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((s) => (
            <motion.div key={s.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }}>
              <StoreCard store={s} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!list.length && (
        <EmptyState kind="store" title="فروشگاهی با این مشخصات پیدا نشد" desc="شهر یا دسته‌بندی دیگری را امتحان کن، یا عبارت جستجو را کوتاه‌تر بنویس." className="rounded-[28px] border border-dashed border-line-strong">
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
