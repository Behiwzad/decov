"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { StoreAvatar } from "@/components/ui/bits";
import { Icon, CallIcon, Link01Icon, PlusSignIcon, Tick02Icon } from "@/components/ui/icon";
import { ScrollTabs } from "@/components/ui/scroll-tabs";
import { toast } from "@/lib/cart";
import { cx } from "@/lib/cx";
import type { Product, Store } from "@/lib/data";
import { fa } from "@/lib/utils";

export function StoreActions({ slug }: { slug: string }) {
  const [following, setFollowing] = useState(false);
  const link = `decov.ir/@${slug}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      toast("لینک فروشگاه کپی شد", link);
    } catch {
      toast("کپی نشد؛ لینک فروشگاه:", link);
    }
  };
  return (
    <>
      <Button size="xl" variant="secondary" aria-pressed={following} onClick={() => setFollowing(!following)} className="glass text-fg max-sm:px-3 max-sm:text-sm">
        <Icon icon={following ? Tick02Icon : PlusSignIcon} size={18} />
        {following ? "دنبال می‌کنید" : "دنبال کردن"}
      </Button>
      <button type="button" onClick={copy} aria-label="کپی لینک فروشگاه" title={link} className="glass grid size-12 shrink-0 place-items-center rounded-xl transition-colors hover:bg-surface-2">
        <Icon icon={Link01Icon} size={20} />
      </button>
    </>
  );
}

/** The store's own menu. It stays under the site header and marks the section on screen. */
export function StoreNav({ store, links }: { store: Pick<Store, "slug" | "name" | "brand" | "monogram" | "phone">; links: { id: string; label: string }[] }) {
  const [at, setAt] = useState("");
  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => setAt((now) => (e.isIntersecting ? e.target.id : now === e.target.id ? "" : now))), { rootMargin: "-30% 0px -65%" });
    for (const l of links) {
      const el = document.getElementById(l.id);
      if (el) seen.observe(el);
    }
    return () => seen.disconnect();
  }, [links]);

  return (
    <nav aria-label={`بخش‌های ${store.name}`} className="glass sticky top-[4.25rem] z-(--z-dropdown) flex h-13 items-center gap-3 rounded-2xl px-2 md:top-20">
      <a href="#top" className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-lg px-1 max-md:hidden">
        <StoreAvatar store={store} size={32} />
        <span className="text-sm font-bold">{store.name}</span>
      </a>
      <span aria-hidden className="h-5 w-px bg-line-strong max-md:hidden" />
      <div className="no-scrollbar flex min-w-0 flex-1 gap-0.5 overflow-x-auto">
        {links.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            aria-current={at === l.id ? "true" : undefined}
            className={cx("flex h-9 shrink-0 items-center rounded-lg px-2.5 text-sm transition-colors -outline-offset-2 md:px-3", at === l.id ? "bg-primary-soft font-semibold text-primary" : "text-muted hover:text-fg")}
          >
            {l.label}
          </a>
        ))}
      </div>
      <a href={`tel:${store.phone}`} className="action-quiet flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium">
        <Icon icon={CallIcon} size={16} />
        <span className="max-sm:sr-only">تماس</span>
      </a>
    </nav>
  );
}

type Cat = { slug: string; name: string };

/** All products of the store. A banner may open it on one category (?cat=tile). */
export function StoreCatalog(props: { items: Product[]; cats: Cat[] }) {
  const cat = useSearchParams().get("cat");
  const initial = props.cats.some((c) => c.slug === cat) ? cat! : "all";
  return <CatalogGrid key={initial} {...props} initial={initial} />;
}

export function CatalogGrid({ items, cats, initial = "all" }: { items: Product[]; cats: Cat[]; initial?: string }) {
  const [cat, setCat] = useState(initial);
  const shown = cat === "all" ? items : items.filter((p) => p.category === cat);
  return (
    <div className="flex flex-col gap-4">
      {cats.length > 1 && <ScrollTabs label="دسته‌بندی محصولات" value={cat} onChange={setCat} tabs={[{ id: "all", name: `همه (${fa(items.length)})` }, ...cats.map((c) => ({ id: c.slug, name: c.name }))]} />}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
