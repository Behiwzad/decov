"use client";

import { AnimatePresence } from "motion/react";
import { addToCart, toast } from "@/lib/cart";
import { getProduct, type Product } from "@/lib/data";
import { useFavorites } from "@/lib/favorites";
import { fa } from "@/lib/utils";
import { MotionProductCard } from "./motion-product-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon, AiMagicIcon, ShoppingBag01Icon } from "@/components/ui/icon";
import { useMounted } from "@/components/cart/cart-view";

// first liked wall + first liked floor, so both surfaces are tried together
function tryHref(items: Product[]) {
  const w = items.find((p) => p.surface.includes("wall"));
  const f = items.find((p) => p.surface.includes("floor") && p !== w);
  const q = new URLSearchParams({ room: "living" });
  if (w) q.set("wall", w.id);
  if (f) q.set("floor", f.id);
  return `/visualizer?${q}`;
}

export function FavoritesView() {
  const ids = useFavorites();
  const mounted = useMounted();
  const items = ids.map(getProduct).filter(Boolean) as Product[];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold leading-10 md:text-3xl md:leading-11">علاقه‌مندی‌ها</h1>
          <p className="mt-1 text-sm text-muted">{mounted && items.length ? `${fa(items.length)} محصول ذخیره کرده‌ای` : "محصولاتی که قلبشان را بزنی اینجا می‌مانند."}</p>
        </div>
        {mounted && items.length > 0 && (
          <div className="flex gap-2">
            <ButtonLink href={tryHref(items)} variant="outline">
              <Icon icon={AiMagicIcon} size={18} />
              امتحان در اتاق
            </ButtonLink>
            <Button
              onClick={() => {
                items.forEach((p) => addToCart(p.id, 1, undefined, true));
                toast("به سبد خرید اضافه شد", `${fa(items.length)} محصول`, { href: "/cart", action: "مشاهده سبد" });
              }}
            >
              <Icon icon={ShoppingBag01Icon} size={18} />
              همه به سبد
            </Button>
          </div>
        )}
      </div>

      {!mounted ? (
        <div className="h-80 animate-pulse rounded-3xl bg-surface" />
      ) : items.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence initial={false}>
            {items.map((p) => (
              <MotionProductCard key={p.id} product={p} />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <EmptyState kind="search" title="هنوز چیزی را نپسندیده‌ای" desc="روی آیکون قلب هر محصول بزن تا برای مقایسه و خرید بعدی اینجا ذخیره شود." className="rounded-3xl border border-dashed border-line-strong">
          <ButtonLink href="/products">مشاهده محصولات</ButtonLink>
        </EmptyState>
      )}
    </>
  );
}
