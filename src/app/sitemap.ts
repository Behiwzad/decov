import type { MetadataRoute } from "next";
import { products, stores } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/products", "/stores", "/visualizer", "/pricing", "/join", ...stores.map((s) => `/stores/${s.slug}`), ...products.map((p) => `/products/${p.id}`)];
  return paths.map((p) => ({ url: `https://decov.ir${p}` }));
}
