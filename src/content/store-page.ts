import { getCategory, products as all, type CategorySlug, type Product, type Store } from "@/lib/data";
import { toman } from "@/lib/utils";
import { discount, type Banner } from "./home";

/** What one store's page advertises. Everything comes from the store's own entry and products. */
const rooms = [
  { id: "living", name: "نشیمن" },
  { id: "bedroom", name: "اتاق خواب" },
  { id: "kitchen", name: "آشپزخانه" },
  { id: "office", name: "اتاق کار" },
];

export function storePage(store: Store, items: Product[] = all.filter((p) => p.store === store.slug)) {
  const popular = [...items].sort((a, b) => b.reviews - a.reviews);
  const lead = [...items].sort((a, b) => discount(b) - discount(a) || b.reviews - a.reviews).slice(0, 4);
  const slides: Banner[] = lead.map((p) => ({
    id: p.id,
    texture: p.texture,
    kicker: discount(p) ? `٪${discount(p).toLocaleString("fa-IR")} تخفیف` : p.isNew ? "تازه رسیده" : "انتخاب خریداران",
    title: p.name,
    text: toman(p.price),
    cta: "دیدن محصول",
    href: `/products/${p.id}`,
  }));

  const slugs = [...new Set(items.map((p) => p.category))] as CategorySlug[];
  const cats = slugs.map((slug) => ({ ...getCategory(slug)!, count: items.filter((p) => p.category === slug).length })).sort((a, b) => b.count - a.count);
  const ai = store.plan !== "starter";
  const side: Banner[] = cats.slice(0, 2).map((c) => ({
    id: c.slug,
    image: c.image,
    kicker: "",
    title: c.name,
    text: `${c.count.toLocaleString("fa-IR")} محصول، از ${toman(Math.min(...items.filter((p) => p.category === c.slug).map((p) => p.price)))}`,
    cta: "",
    href: cats.length > 1 ? `/stores/${store.slug}?cat=${c.slug}#products` : "#products",
  }));
  if (side.length < 2)
    side.push(
      ai
        ? { id: "room", image: "room-living", kicker: "", title: "امتحان در اتاق خودت", text: "با عکس خانهٔ خودت ببین", cta: "", href: "#rooms" }
        : { id: "visit", image: store.cover, kicker: "", title: "خرید حضوری", text: store.address, cta: "", href: "#contact" },
    );

  // each room shows another product of the store, already laid when the room opens
  const looks = ai
    ? rooms.map((r, i) => {
        const product = popular[i % popular.length];
        return { ...r, product, href: `/visualizer?room=${r.id}&${product.surface.includes("floor") ? "floor" : "wall"}=${product.id}` };
      })
    : [];

  // Iranian year at build time
  const now = +new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric" }).formatToParts(new Date()).find((x) => x.type === "year")!.value;

  return { years: now - store.since, slides, side, cats, looks, popular, fresh: items.filter((p) => p.isNew), ai };
}
