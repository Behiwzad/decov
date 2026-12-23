import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ProductCard } from "@/components/product/product-card";
import { StoreCard } from "@/components/store/store-card";
import { Badge, PlanBadge, Rating } from "@/components/ui/bits";
import { Button } from "@/components/ui/button";
import { products, stores } from "@/lib/data";

export const metadata: Metadata = { title: "سیستم طراحی", robots: { index: false, follow: false } };

const colors = ["bg", "surface", "surface-2", "surface-3", "line", "line-strong", "fg", "muted", "subtle", "primary", "primary-solid", "primary-hover", "accent", "accent-solid", "tint-from", "tint-to", "success", "warning", "danger", "cta"];
const brand = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const type = ["text-xs", "text-sm", "text-base", "text-lg", "text-xl", "text-2xl", "text-3xl", "text-4xl", "text-5xl"];

export default function DesignSystem() {
  return (
    <div className="container-x flex flex-col gap-16 py-12">
      <h1 className="text-soft text-4xl font-bold">سیستم طراحی دکووی</h1>
      <Block title="توکن‌های رنگ">
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6 lg:grid-cols-9">
          {colors.map((c) => (
            <Chip key={c} name={c} value={`var(--${c})`} />
          ))}
        </div>
      </Block>
      <Block title="طیف برند">
        <div className="grid grid-cols-4 gap-3 md:grid-cols-11">
          {brand.map((n) => (
            <Chip key={n} name={String(n)} value={`var(--color-brand-${n})`} />
          ))}
        </div>
      </Block>
      <Block title="تایپوگرافی">
        <div className="flex flex-col gap-4">
          {type.map((t) => (
            <p key={t} className={t}>
              دیوار و کف خانه <span dir="ltr">{t}</span>
            </p>
          ))}
        </div>
      </Block>
      <Block title="دکمه‌ها">
        <div className="flex flex-wrap items-center gap-3">
          {(["primary", "secondary", "outline", "ghost", "accent"] as const).map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
          <Button disabled>غیرفعال</Button>
        </div>
      </Block>
      <Block title="برچسب‌ها">
        <div className="flex flex-wrap items-center gap-3">
          {(["neutral", "primary", "accent", "success", "inverse"] as const).map((t) => (
            <Badge key={t} tone={t}>
              {t}
            </Badge>
          ))}
          <PlanBadge plan="pro" />
          <Rating value={4.8} count={120} />
        </div>
      </Block>
      <Block title="کارت‌ها">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCard product={products[1]} compact />
          <ProductCard product={products[0]} />
          <StoreCard store={stores[0]} />
        </div>
      </Block>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Chip({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="h-16 rounded-xl border border-line-strong" style={{ background: value }} />
      <span dir="ltr" className="truncate text-center text-xs text-muted">
        {name}
      </span>
    </div>
  );
}
