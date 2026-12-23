import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BannerCard, HeroBanners } from "@/components/home/hero-banners";
import { LogoMark } from "@/components/layout/logo";
import { ProductCard } from "@/components/product/product-card";
import { PlanBadge, StoreAvatar } from "@/components/ui/bits";
import { ButtonLink } from "@/components/ui/button";
import { Icon, Star, AiMagicIcon, ArrowLeft01Icon, Location01Icon, ShoppingBag01Icon } from "@/components/ui/icon";
import { ImageSlot } from "@/components/ui/image-slot";
import { Slider } from "@/components/ui/slider";
import { storePage } from "@/content/store-page";
import type { Product, Store } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { fa, faCompact, faDecimal } from "@/lib/utils";
import { StoreContact } from "./store-contact";
import { CatalogGrid, StoreActions, StoreCatalog, StoreNav } from "./store-parts";

const CARD = "w-44 sm:w-52 lg:w-[calc((100%-3rem)/4.5)]";

/** A store's own landing page: its cover fills the top of the screen, then its offers, collections, rooms, products and story. */
export function StoreSite({ store, items }: { store: Store; items: Product[] }) {
  const page = storePage(store, items);
  const cats = page.cats.map(({ slug, name }) => ({ slug, name }));
  const year = fa(store.since).replace(/٬/g, "");
  const links = [
    { id: "offers", label: "ویترین" },
    ...(page.ai ? [{ id: "rooms", label: "در اتاق" }] : []),
    { id: "products", label: "محصولات" },
    { id: "about", label: "درباره ما" },
    { id: "contact", label: "تماس" },
  ];

  return (
    <div id="top">
      {/* the cover runs up behind the site header; it is always dark, so its text reads the same in both themes */}
      <section data-theme="dark" className="relative isolate -mt-18 flex min-h-[31rem] flex-col justify-end text-fg md:min-h-[35rem]">
        <ImageSlot id={store.cover} alt={`نمای ${store.name}`} priority sizes="100vw" className="absolute inset-x-0 top-0 bottom-px -z-20" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-bg via-bg/65 via-45% to-bg/10" />
        <div className="container-x flex flex-col gap-5 pb-16 md:pb-20">
          <div className="flex items-center gap-4 md:gap-5">
            <StoreAvatar store={store} size={88} className="ring-4 ring-white/15 max-md:!size-16 max-md:!text-2xl" />
            <div className="flex min-w-0 flex-col items-start gap-1.5">
              <span className="flex items-center gap-2 text-sm">
                <Icon icon={Location01Icon} size={16} />
                {store.city}، از سال {year}
                <PlanBadge plan={store.plan} />
              </span>
              <h1 className="text-3xl font-extrabold leading-[1.35] md:text-5xl md:leading-[1.35]">{store.name}</h1>
            </div>
          </div>
          <p className="text-lg text-fg/90 md:text-xl">{store.tagline}</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="#products" size="xl" className="max-sm:px-3 max-sm:text-sm">
              <Icon icon={ShoppingBag01Icon} size={18} />
              دیدن محصولات
            </ButtonLink>
            <StoreActions slug={store.slug} />
          </div>
        </div>
      </section>

      <div className="container-x flex flex-col gap-10 md:gap-14">
        <dl className="panel relative -mt-10 -mb-6 grid grid-cols-2 gap-y-4 rounded-3xl py-4 text-center md:-mb-10 md:grid-cols-4 md:divide-x md:divide-line">
          <Fact label={`از ${fa(store.reviews)} نظر`}>
            <Star size={18} />
            {faDecimal(store.rating)}
          </Fact>
          <Fact label="دنبال‌کننده">{faCompact(store.followers)}</Fact>
          <Fact label="محصول">{fa(items.length)}</Fact>
          <Fact label="شروع فعالیت">{year}</Fact>
        </dl>

        <StoreNav store={{ slug: store.slug, name: store.name, brand: store.brand, monogram: store.monogram, phone: store.phone }} links={links} />

        <section id="offers" aria-label="ویترین فروشگاه" className="grid scroll-mt-40 gap-3 md:gap-4 lg:h-[25rem] lg:grid-cols-[1fr_20rem]">
          <HeroBanners banners={page.slides} />
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-1">
            {page.side.map((b) => (
              <BannerCard key={b.id} banner={b} size="sm" sizes="(min-width: 1024px) 320px, 50vw" className="aspect-[4/3] sm:aspect-[2/1] lg:aspect-auto" />
            ))}
          </div>
        </section>

        <Part title="محبوب‌ترین‌های فروشگاه">
          <Slider label="محبوب‌ترین‌های فروشگاه" itemClassName={CARD}>
            {page.popular.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </Slider>
        </Part>

        {page.ai && (
          <Part id="rooms" title="محصولات ما در اتاق" note="اتاق را باز کن؛ محصول از قبل روی دیوار یا کف نشسته است.">
            <Slider label="محصولات ما در اتاق" itemClassName="w-64 lg:w-[calc((100%-2rem)/3.4)]">
              {page.looks.map((l) => (
                <Link key={l.id} href={l.href} className="group relative block aspect-[4/3] overflow-hidden rounded-3xl -outline-offset-2">
                  <ImageSlot id={`room-${l.id}`} alt="" label={false} sizes="(min-width: 1024px) 380px, 256px" className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                  <span className="glass absolute inset-x-2 bottom-2 flex items-center gap-3 rounded-xl p-2">
                    <span className="size-11 shrink-0 rounded-lg ring-1 ring-line" style={textureStyle(l.product.texture, 36)} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-bold">{l.product.name}</span>
                      <span className="truncate text-xs text-fg/80">امتحان در {l.name}</span>
                    </span>
                    <Icon icon={AiMagicIcon} size={20} className="me-1 shrink-0 text-primary" />
                  </span>
                </Link>
              ))}
            </Slider>
          </Part>
        )}

        {page.fresh.length > 1 && (
          <Part title="تازه‌رسیده‌ها">
            <Slider label="تازه‌رسیده‌ها" itemClassName="w-72 lg:w-[calc((100%-2rem)/3)]">
              {page.fresh.map((p) => (
                <Link key={p.id} href={`/products/${p.id}`} className="panel group flex items-center gap-4 rounded-3xl p-2 transition-colors hover:border-line-strong">
                  <span className="size-24 shrink-0 rounded-inset" style={textureStyle(p.texture, 56)} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-sm font-bold group-hover:text-primary">{p.name}</span>
                    <span className="truncate text-xs text-muted">{p.size}</span>
                    <span className="text-sm font-bold">
                      {fa(p.price)} <span className="text-xs font-normal text-muted">تومان</span>
                    </span>
                  </span>
                  <Icon icon={ArrowLeft01Icon} size={18} className="me-2 shrink-0 text-muted" />
                </Link>
              ))}
            </Slider>
          </Part>
        )}

        <Part id="products" title="همه محصولات">
          <Suspense fallback={<CatalogGrid items={items} cats={cats} />}>
            <StoreCatalog items={items} cats={cats} />
          </Suspense>
        </Part>

        <section id="about" aria-labelledby="about-title" className="grid scroll-mt-40 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* two photos and a plate that overlap like prints on a table */}
          <div className="relative pb-10 ps-10 lg:col-span-6 lg:pb-14 lg:ps-16">
            <ImageSlot id={store.cover} alt={`داخل ${store.name}`} className="aspect-[5/4] rounded-3xl" />
            <ImageSlot id={page.cats[0].image} alt="" label={false} sizes="(min-width: 1024px) 280px, 45vw" className="absolute! bottom-0 start-0 aspect-square w-[42%] rounded-3xl ring-8 ring-bg" />
            <div className="glass absolute end-4 top-4 flex items-center gap-3 rounded-2xl py-2.5 pe-4 ps-3">
              <span className="text-3xl font-extrabold text-primary">{fa(page.years)}</span>
              <span className="text-xs leading-5">
                سال
                <br />
                تجربه
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-6">
            <span className="text-sm font-medium text-primary">درباره {store.name}</span>
            <h2 id="about-title" className="text-balance text-3xl font-extrabold leading-[1.45] md:text-4xl md:leading-[1.45]">
              {store.tagline}
            </h2>
            <p className="max-w-prose text-base leading-8 text-muted">{store.about}</p>
            <ul className="mt-1 border-t border-line">
              {page.cats.map((c) => (
                <li key={c.slug} className="border-b border-line">
                  <Link href={page.cats.length > 1 ? `/stores/${store.slug}?cat=${c.slug}#products` : "#products"} className="group flex items-center gap-4 py-3.5">
                    <span className="flex shrink-0">
                      {items
                        .filter((p) => p.category === c.slug)
                        .slice(0, 4)
                        .map((p) => (
                          <span key={p.id} className="-ms-3 size-11 rounded-full ring-3 ring-bg first:ms-0" style={textureStyle(p.texture, 30)} />
                        ))}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold transition-colors group-hover:text-primary">{c.name}</span>
                    <span className="shrink-0 text-sm text-muted">{fa(c.count)} محصول</span>
                    <Icon icon={ArrowLeft01Icon} size={18} className="shrink-0 text-muted transition-transform group-hover:-translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <StoreContact store={store} />

        <p className="flex items-center justify-center gap-2 text-xs text-muted">
          <LogoMark size={18} />
          این فروشگاه با دکووی ساخته شده است
        </p>
      </div>
    </div>
  );
}

function Part({ id, title, note, children }: { id?: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="min-w-0 scroll-mt-40">
      <div className="mb-4 flex flex-col gap-1">
        <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
        {note && <p className="text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-0.5 px-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="flex items-center justify-center gap-1.5 text-xl font-bold">{children}</dd>
    </div>
  );
}
