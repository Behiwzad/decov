"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { Product } from "@/lib/data";
import { getStore, getCategory } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { useIsFavorite, toggleFavorite } from "@/lib/favorites";
import { cn, fa, toman } from "@/lib/utils";
import { Badge, PlanBadge, Rating, StoreAvatar } from "@/components/ui/bits";
import { Icon, AiMagicIcon, PlusSignIcon, FavouriteIcon } from "@/components/ui/icon";
import { addToCart } from "@/lib/cart";

export function Swatch({ product, className, scale }: { product: Product; className?: string; scale?: number }) {
  return <div className={cn("h-full w-full", className)} style={textureStyle(product.texture, scale ?? Math.round((product.scale ?? 120) * 0.55))} />;
}

export function ProductCard({ product, compact }: { product: Product; compact?: boolean }) {
  const store = getStore(product.store)!;
  const cat = getCategory(product.category)!;
  const ai = store.plan !== "starter";
  const liked = useIsFavorite(product.id);
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-xs transition-[box-shadow,border-color] duration-300 hover:border-line-strong hover:shadow-md"
    >
      <Link href={`/products/${product.id}`} className="relative block aspect-[4/3.4] overflow-hidden rounded-[18px]">
        <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.06]">
          <Swatch product={product} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.isNew && <Badge tone="inverse">جدید</Badge>}
            {off > 0 && <Badge className="bg-accent text-white ring-0">٪{fa(off)} تخفیف</Badge>}
          </div>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleFavorite(product.id, product.name)}
        aria-label={liked ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
        aria-pressed={liked}
        className={cn("glass absolute end-4 top-4 grid size-9 place-items-center rounded-full shadow-sm transition-all hover:scale-110", liked ? "text-danger" : "text-muted")}
      >
        <motion.span key={String(liked)} initial={liked ? { scale: 0.5 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="grid">
          <Icon icon={FavouriteIcon} size={17} className={cn(liked && "fill-danger")} />
        </motion.span>
      </button>

      <div className="flex flex-1 flex-col gap-3 px-2.5 pb-2 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link href={`/stores/${store.slug}`} className="flex min-w-0 items-center gap-2 text-xs text-muted transition-colors hover:text-fg">
            <StoreAvatar store={store} size={22} />
            <span className="truncate">{store.name}</span>
            <PlanBadge plan={store.plan} compact />
          </Link>
          <Rating value={product.rating} />
        </div>
        <Link href={`/products/${product.id}`} className="line-clamp-1 text-[15px] font-semibold leading-7 hover:text-primary">
          {product.name}
        </Link>
        {!compact && (
          <div className="flex flex-wrap gap-1.5">
            <Badge>{cat.name}</Badge>
            <Badge>{product.size}</Badge>
          </div>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div className="flex flex-col">
            {product.oldPrice && <span className="text-xs text-subtle line-through decoration-subtle/60">{fa(product.oldPrice)}</span>}
            <span className="text-[15px] font-bold">
              {toman(product.price)}
              <span className="ms-1 text-[11px] font-normal text-subtle">/ {product.unit}</span>
            </span>
          </div>
          <button
            type="button"
            aria-label="افزودن به سبد"
            onClick={() => addToCart(product.id, 1, product.name)}
            className="grid size-9 place-items-center rounded-xl bg-surface-2 text-fg transition-colors hover:bg-fg hover:text-bg"
          >
            <Icon icon={PlusSignIcon} size={18} />
          </button>
        </div>
        {ai && (
          <Link
            href={`/visualizer?product=${product.id}`}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary-soft text-[13px] font-medium text-primary transition-all hover:bg-primary hover:text-white"
          >
            <Icon icon={AiMagicIcon} size={17} />
            امتحان در اتاق
          </Link>
        )}
      </div>
    </motion.article>
  );
}
