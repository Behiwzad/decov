import { categories, products, stores, type CategorySlug, type Texture } from "@/lib/data";
import { toman } from "@/lib/utils";

/** Everything the home page advertises; a banner shows a photo, or a product's texture. Prices and names always come from the catalogue. */
export type Banner = { id: string; image?: string; texture?: Texture; kicker: string; title: string; text: string; cta: string; href: string };

const storeBanner = (slug: string): Banner => {
  const s = stores.find((x) => x.slug === slug)!;
  return { id: slug, image: s.cover, kicker: `فروشگاه · ${s.city}`, title: s.name, text: s.tagline, cta: "ورود به فروشگاه", href: `/stores/${slug}` };
};

const categoryBanner = (slug: CategorySlug): Banner => {
  const c = categories.find((x) => x.slug === slug)!;
  const min = Math.min(...products.filter((p) => p.category === slug).map((p) => p.price));
  return { id: slug, image: c.image, kicker: c.blurb, title: c.name, text: `از ${toman(min)}`, cta: "دیدن محصولات", href: `/products?category=${slug}` };
};

export const heroBanners = [storeBanner("mehregan-tile"), categoryBanner("parquet"), storeBanner("atelier-divar"), categoryBanner("stone"), storeBanner("termeh-carpet")];
export const sideBanners = [categoryBanner("wallpaper"), storeBanner("rangara")];
export const wideBanners = [storeBanner("parquet-novin"), storeBanner("alborz-stone")];
export const tileBanners = (["tile", "panel", "vinyl", "paint"] as const).map(categoryBanner);

export const discount = (p: { price: number; oldPrice?: number }) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

export const shelves = {
  offers: products.filter((p) => p.oldPrice).sort((a, b) => discount(b) - discount(a)),
  popular: [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 12),
  fresh: products.filter((p) => p.isNew).slice(0, 12),
  cheap: [...products].sort((a, b) => a.price - b.price).slice(0, 12),
  topRated: [...products].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 12),
  stores: [...stores].sort((a, b) => b.followers - a.followers),
};
