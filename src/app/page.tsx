import type { Metadata } from "next";
import { Suspense } from "react";
import { BannerCard, HeroBanners } from "@/components/home/hero-banners";
import { CategoryStrip, Offers, ProductShelf, Ranking, StoreShelf, StoreWindows } from "@/components/home/sections";
import { ArchBackdrop } from "@/components/ui/arch-backdrop";
import { heroBanners, shelves, sideBanners, tileBanners, wideBanners } from "@/content/home";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Holds a shelf's place until it is swapped in, right after the first paint. */
const later = <div className="h-96" />;

/**
 * The storefront: banners and shelves of stores and products, nothing else.
 * Nothing here waits for data; each Suspense only lets React wake a shelf below
 * the fold up in a task of its own, so the page answers touches while it starts.
 */
export default function Home() {
  return (
    <div className="relative isolate flex flex-col gap-12 pt-4 md:gap-16 md:pt-8">
      <ArchBackdrop className="bottom-auto h-[54rem]" />
      <h1 className="sr-only">دکووی؛ فروشگاه‌ها و محصولات دیوار و کف</h1>

      <div className="container-x grid gap-3 md:gap-4 lg:h-[26rem] lg:grid-cols-[1fr_20rem]">
        <HeroBanners banners={heroBanners} />
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-1">
          {sideBanners.map((b) => (
            <BannerCard key={b.id} banner={b} size="sm" sizes="(min-width: 1024px) 320px, 50vw" className="aspect-[4/3] sm:aspect-[2/1] lg:aspect-auto" />
          ))}
        </div>
      </div>

      <CategoryStrip />
      <Offers />
      <Suspense fallback={later}>
        <StoreShelf />
      </Suspense>

      <div className="container-x grid gap-3 md:grid-cols-2 md:gap-4">
        {wideBanners.map((b) => (
          <BannerCard key={b.id} banner={b} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[2/1] lg:aspect-[5/2]" />
        ))}
      </div>

      <Suspense fallback={later}>
        <ProductShelf id="popular" title="محبوب‌ترین محصولات" href="/products" items={shelves.popular} />
      </Suspense>
      <Suspense fallback={later}>
        <StoreWindows />
      </Suspense>
      <Suspense fallback={later}>
        <ProductShelf id="fresh" title="تازه‌رسیده‌ها" href="/products?sort=new" items={shelves.fresh} />
      </Suspense>

      <div className="container-x grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {tileBanners.map((b) => (
          <BannerCard key={b.id} banner={b} size="sm" sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[4/3]" />
        ))}
      </div>

      <Suspense fallback={later}>
        <Ranking />
      </Suspense>
      <Suspense fallback={later}>
        <ProductShelf id="cheap" title="قیمت‌های اقتصادی" href="/products?sort=cheap" items={shelves.cheap} />
      </Suspense>
    </div>
  );
}
