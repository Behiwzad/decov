import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/lib/data";
import { getStore, getCategory } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { cn, fa } from "@/lib/utils";
import { Badge, PlanBadge, Rating, StoreAvatar } from "@/components/ui/bits";
import { Icon, AiMagicIcon } from "@/components/ui/icon";
import { AddButton, FavoriteButton } from "./card-actions";

export function Swatch({ product, className, scale }: { product: Product; className?: string; scale?: number }) {
  return <div className={cn("h-full w-full", className)} style={textureStyle(product.texture, scale ?? Math.round((product.scale ?? 120) * 0.55))} />;
}

export const cardShell = "panel group relative flex h-full flex-col rounded-3xl p-2 transition-[border-color] duration-200 hover:border-line-strong";

/** Product card. `compact` is the shelf version, without the room-preview button; two to a row on a phone, the full card drops it too. Lists that reorder use MotionProductCard. */
export function ProductCard({ product, compact }: { product: Product; compact?: boolean }): ReactNode {
  return (
    <article className={cn(cardShell, !compact && "lazy-paint")}>
      <CardBody product={product} compact={compact} />
    </article>
  );
}

export function CardBody({ product, compact }: { product: Product; compact?: boolean }) {
  const store = getStore(product.store)!;
  const cat = getCategory(product.category)!;
  const ai = store.plan !== "starter";
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const href = `/products/${product.id}`;

  return (
    <>
      <Link href={href} aria-label={product.name} className="relative block aspect-[4/3] overflow-hidden rounded-inset">
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
          <Swatch product={product} />
        </div>
        <div className="absolute start-2 top-2 flex flex-wrap gap-1.5">
          {off > 0 && <Badge className="bg-warning-300 font-bold text-neutral-950 ring-0">٪{fa(off)}</Badge>}
          {product.isNew && <Badge className="glass text-fg ring-0">جدید</Badge>}
        </div>
      </Link>
      <FavoriteButton id={product.id} name={product.name} />

      <div className="flex flex-1 flex-col gap-2 px-1 pb-1 pt-3">
        <Link href={href} className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 lg:line-clamp-1 lg:min-h-0 hover:text-primary">
          {product.name}
        </Link>
        <div className="flex items-center justify-between gap-2">
          <Link href={`/stores/${store.slug}`} className="flex min-w-0 items-center gap-1.5 text-xs text-muted transition-colors hover:text-fg">
            <StoreAvatar store={store} size={20} />
            <span className="truncate">{store.name}</span>
            {!compact && <PlanBadge plan={store.plan} compact className="max-sm:hidden" />}
          </Link>
          <Rating value={product.rating} className="shrink-0" />
        </div>
        {!compact && (
          <p className="truncate text-xs text-muted max-sm:hidden">
            {cat.name} · {product.size}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div className="flex min-w-0 flex-col">
            {product.oldPrice && <s className="text-xs text-subtle">{fa(product.oldPrice)}</s>}
            <span className="whitespace-nowrap text-base font-bold">
              {fa(product.price)} <span className="text-xs font-normal text-muted">تومان</span>
            </span>
          </div>
          <AddButton id={product.id} name={product.name} />
        </div>
        {!compact && (
          <Link href={ai ? `/visualizer?product=${product.id}` : href} className="action-quiet mt-1 flex h-10 max-sm:hidden items-center justify-center gap-2 rounded-lg text-sm font-medium text-fg">
            {ai && <Icon icon={AiMagicIcon} size={16} className="text-primary" />}
            {ai ? "امتحان در اتاق" : "مشاهده محصول"}
          </Link>
        )}
      </div>
    </>
  );
}
