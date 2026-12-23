import Link from "next/link";
import type { ReactNode } from "react";
import { shelves } from "@/content/home";
import { OfferPattern } from "./offer-pattern";
import { ProductCard } from "@/components/product/product-card";
import { StoreCard } from "@/components/store/store-card";
import { PlanBadge, Rating, StoreAvatar } from "@/components/ui/bits";
import { ButtonLink } from "@/components/ui/button";
import { Icon, ArrowLeft01Icon, DiscountTag01Icon } from "@/components/ui/icon";
import { ImageSlot } from "@/components/ui/image-slot";
import { Slider } from "@/components/ui/slider";
import { categories, getStore, products, productsOfStore, type Product } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { fa, toman } from "@/lib/utils";

const CARD = "w-44 sm:w-52 lg:w-[calc((100%-4rem)/5)]";

/** One shelf of the storefront: title, "see all" link, content. */
export function Shelf({ id, title, href, children }: { id: string; title: string; href?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="container-x lazy-paint">
      <div className="mb-4 flex items-center justify-between gap-4 md:mb-6">
        <h2 id={id} className="text-xl font-bold md:text-2xl">
          {title}
        </h2>
        {href && (
          <Link href={href} aria-label={`مشاهده همه: ${title}`} className="flex h-11 shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">
            مشاهده همه
            <Icon icon={ArrowLeft01Icon} size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function ProductShelf({ id, title, href, items }: { id: string; title: string; href: string; items: Product[] }) {
  return (
    <Shelf id={id} title={title} href={href}>
      <Slider label={title} itemClassName={CARD}>
        {items.map((p) => (
          <ProductCard key={p.id} product={p} compact />
        ))}
      </Slider>
    </Shelf>
  );
}

export function CategoryStrip() {
  return (
    <section aria-label="دسته‌بندی محصولات" className="container-x">
      <Slider label="دسته‌بندی محصولات" itemClassName="w-28 md:w-36 lg:w-[calc((100%-7rem)/8)]">
        {categories.map((c) => (
          <Link key={c.slug} href={`/products?category=${c.slug}`} className="panel group flex flex-col gap-3 rounded-3xl p-2 pb-3 text-center">
            <span className="block overflow-hidden rounded-inset">
              <ImageSlot id={c.image} alt="" label={false} sizes="160px" className="aspect-square transition-transform duration-500 ease-out group-hover:scale-105" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="truncate text-sm font-semibold">{c.name}</span>
              <span className="text-xs text-muted">{fa(products.filter((p) => p.category === c.slug).length)} محصول</span>
            </span>
          </Link>
        ))}
      </Slider>
    </section>
  );
}

/** Discount shelf as a neutral coupon: the stub names the offer, the products sit past the perforation. Yellow marks the saving, nothing else is coloured. */
export function Offers() {
  const items = shelves.offers;
  const most = Math.max(...items.map((p) => Math.round((1 - p.price / (p.oldPrice ?? p.price)) * 100)));
  return (
    <section aria-labelledby="offers" className="container-x">
      <div className="relative isolate grid gap-8 p-4 lg:grid-cols-[11rem_1fr] lg:gap-10 lg:p-5">
        <div aria-hidden className="coupon absolute inset-0 -z-10 rounded-3xl">
          <OfferPattern />
        </div>
        <div className="flex h-12 items-center gap-3 lg:h-auto lg:flex-col lg:justify-center lg:gap-4 lg:text-center">
          <Icon icon={DiscountTag01Icon} size={32} className="hidden shrink-0 text-warning lg:block" />
          <div className="flex-1 lg:flex-none">
            <h2 id="offers" className="text-xl font-bold lg:text-2xl">
              تخفیف‌دارها
            </h2>
            <p className="text-sm font-medium text-warning lg:mt-1">تا ٪{fa(most)} تخفیف</p>
          </div>
          <ButtonLink href="/products?offers=1" variant="outline">
            مشاهده همه
          </ButtonLink>
        </div>
        <Slider label="محصولات تخفیف‌دار" className="-me-3 lg:-me-4" itemClassName="w-44 sm:w-52 lg:w-[calc((100%-3rem)/3.5)]">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} compact />
          ))}
        </Slider>
      </div>
    </section>
  );
}

export function StoreShelf() {
  return (
    <Shelf id="top-stores" title="فروشگاه‌های پرطرفدار" href="/stores">
      <Slider label="فروشگاه‌های پرطرفدار" itemClassName="w-72 lg:w-[calc((100%-3rem)/4)]">
        {shelves.stores.map((s) => (
          <StoreCard key={s.slug} store={s} />
        ))}
      </Slider>
    </Shelf>
  );
}

/** Shop windows: each slide is a store's banner with four of its products under it. */
export function StoreWindows() {
  return (
    <Shelf id="windows" title="ویترین فروشگاه‌ها" href="/stores">
      <Slider label="ویترین فروشگاه‌ها" itemClassName="w-[min(20rem,85vw)] md:w-[calc((100%-1rem)/2)]">
        {shelves.stores.map((s) => (
          <article key={s.slug} className="panel flex h-full flex-col gap-3 rounded-3xl p-2">
            <Link href={`/stores/${s.slug}`} className="group relative block overflow-hidden rounded-inset">
              <ImageSlot id={s.cover} alt="" label={false} sizes="(min-width: 768px) 600px, 85vw" className="aspect-[21/9] transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
              <span className="glass absolute inset-x-2 bottom-2 flex items-center gap-3 rounded-lg p-2 pe-3">
                <StoreAvatar store={s} size={40} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-base font-bold">{s.name}</span>
                    <PlanBadge plan={s.plan} compact />
                  </span>
                  <span className="truncate text-xs text-fg/80">{s.tagline}</span>
                </span>
                <Rating value={s.rating} />
              </span>
            </Link>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {productsOfStore(s.slug)
                .slice(0, 4)
                .map((p) => (
                  <Link key={p.id} href={`/products/${p.id}`} className="group flex min-w-0 flex-col gap-1 rounded-lg p-1 transition-colors hover:bg-surface-2">
                    <span className="aspect-[4/3] rounded-md" style={textureStyle(p.texture, 48)} />
                    <span className="mt-1 truncate text-xs text-muted group-hover:text-fg">{p.name}</span>
                    <span className="truncate text-xs font-bold">{toman(p.price)}</span>
                  </Link>
                ))}
            </div>
          </article>
        ))}
      </Slider>
    </Shelf>
  );
}

/** Numbered list, three per column, that scrolls sideways. */
export function Ranking() {
  const cols = [0, 3, 6, 9].map((i) => shelves.topRated.slice(i, i + 3));
  return (
    <Shelf id="ranking" title="بالاترین امتیاز خریداران">
      <Slider label="بالاترین امتیاز خریداران" itemClassName="w-72 lg:w-[calc((100%-3rem)/4)]">
        {cols.map((col, c) => (
          <ol key={c} start={c * 3 + 1} className="panel flex flex-col divide-y divide-line rounded-3xl px-3">
            {col.map((p, i) => (
              <li key={p.id}>
                <Link href={`/products/${p.id}`} className="group flex items-center gap-3 py-3">
                  <span className="size-16 shrink-0 rounded-lg" style={textureStyle(p.texture, 40)} />
                  <span className="w-6 shrink-0 text-center text-xl font-bold text-primary">{fa(c * 3 + i + 1)}</span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-sm font-medium group-hover:text-primary">{p.name}</span>
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <Rating value={p.rating} />
                      <span className="truncate">{getStore(p.store)!.name}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ))}
      </Slider>
    </Shelf>
  );
}
