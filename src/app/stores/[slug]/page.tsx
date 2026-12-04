import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getStore, productsOfStore, stores } from "@/lib/data";
import { StoreSite } from "@/components/store/store-site";

// only the known ids exist (required by the static export)
export const dynamicParams = false;

export function generateStaticParams() {
  return stores.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getStore((await params).slug);
  return { title: s ? `${s.name} — ${s.tagline}` : "فروشگاه" };
}

export default function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="container-x pt-6"><div className="aspect-[21/7] animate-pulse rounded-[32px] bg-surface-2" /></div>}>
      <StoreContent params={params} />
    </Suspense>
  );
}

async function StoreContent({ params }: { params: Promise<{ slug: string }> }) {
  const store = getStore((await params).slug);
  if (!store) notFound();
  return <StoreSite store={store} items={productsOfStore(store.slug)} />;
}
