import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsExplorer } from "@/components/product/products-explorer";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "محصولات" };

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "خانه" }, { label: "محصولات" }]}
        title="همه محصولات"
        desc="رنگ، کاغذ دیواری، پارکت، کاشی، سنگ و کفپوش از فروشگاه‌های معتبر — قابل امتحان در اتاق خودت."
      />
      <section className="container-x">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface-2" />}>
          <ProductsExplorer />
        </Suspense>
      </section>
    </>
  );
}
