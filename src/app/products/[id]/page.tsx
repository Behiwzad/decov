import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCategory, getProduct, getStore, products } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui/page-header";
import { ProductGallery, PurchaseBox } from "@/components/product/product-detail";
import { ProductCard } from "@/components/product/product-card";
import { ProductAbout } from "@/components/product/product-about";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/motion";

// only the known ids exist (required by the static export)
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = getProduct((await params).id);
  return { title: p?.name ?? "محصول" };
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="container-x pt-10"><div className="h-[60vh] animate-pulse rounded-3xl bg-surface-2" /></div>}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: Promise<{ id: string }> }) {
  const product = getProduct((await params).id);
  if (!product) notFound();
  const store = getStore(product.store)!;
  const cat = getCategory(product.category)!;
  const similar = products.filter((p) => p.id !== product.id && (p.category === product.category || p.store === product.store)).slice(0, 4);

  const specs = [
    ["دسته‌بندی", cat.name],
    ["ابعاد / حجم", product.size],
    ["پوشش سطح", product.finish],
    ["واحد فروش", product.unit],
    ["پوشش هر واحد", `${product.coverage.toLocaleString("fa-IR")} متر مربع`],
    ["مناسب برای", product.surface.map((s) => (s === "wall" ? "دیوار" : "کف")).join("، ")],
    ["فروشنده", store.name],
  ];

  return (
    <div className="container-x pt-6 md:pt-10">
      <Breadcrumbs crumbs={[{ href: "/", label: "خانه" }, { href: "/products", label: "محصولات" }, { href: `/products?category=${cat.slug}`, label: cat.name }, { label: product.name }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-7">
          <ProductGallery product={product} />
        </Reveal>
        <Reveal delay={0.08} className="lg:col-span-5">
          <PurchaseBox product={product} store={store} />
        </Reveal>
      </div>

      <ProductAbout product={product} store={store} specs={specs} />

      {similar.length > 0 && (
        <section className="mt-24">
          <SectionHeading title="محصولات مشابه" desc="از همین دسته یا همین فروشگاه" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
