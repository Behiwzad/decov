"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PhotoRoom } from "@/components/room/photo-room";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading, StoreAvatar } from "@/components/ui/bits";
import { Reveal } from "@/components/ui/motion";
import {
  Icon,
  Upload01Icon,
  ScanIcon,
  ShoppingBag01Icon,
  ArrowLeft01Icon,
  CheckmarkCircle02Icon,
  Image01Icon,
} from "@/components/ui/icon";
import { categories, getProduct, products, stores } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { cn, toman } from "@/lib/utils";
import { asset } from "@/lib/asset";

/* ───────────────────────── How it works ───────────────────────── */

export function HowItWorks() {
  const steps = [
    { n: "۰۱", icon: Upload01Icon, title: "عکس اتاقت را بده", desc: "از گالری آپلود کن یا یکی از اتاق‌های نمونه دکووی را انتخاب کن.", visual: <UploadVisual /> },
    { n: "۰۲", icon: ScanIcon, title: "هوش مصنوعی سطوح را جدا می‌کند", desc: "مدل Image Segmentation ما دیوار و کف را در چند ثانیه تشخیص می‌دهد.", visual: <SegmentVisual /> },
    { n: "۰۳", icon: ShoppingBag01Icon, title: "امتحان کن، مقایسه کن، بخر", desc: "محصولات واقعی فروشگاه‌ها را روی فضای خودت ببین و مستقیم سفارش بده.", visual: <PickVisual /> },
  ];
  return (
    <section className="container-x pb-4 pt-20 md:pb-6 md:pt-28">
      <SectionHeading
        center
        eyebrow="چطور کار می‌کند"
        title={<>سه قدم تا اتاقی که <span className="text-primary">دقیقاً</span> می‌خواهی</>}
        desc="بدون حدس و گمان، بدون مرجوعی. قبل از هر خرید، نتیجه را روی فضای واقعی خودت ببین."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.08} className="group flex flex-col overflow-hidden rounded-[28px] border border-line bg-surface shadow-xs transition-shadow hover:shadow-md">
            <div className="relative h-56 overflow-hidden border-b border-line bg-surface-2">
              <div className="absolute inset-0 bg-grid" />
              {s.visual}
            </div>
            <div className="flex flex-col gap-2.5 p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-fg text-bg">
                  <Icon icon={s.icon} size={20} />
                </span>
                <span className="font-mono text-sm text-subtle">{s.n}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
              <p className="text-sm leading-7 text-muted">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function UploadVisual() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative w-[78%] rounded-2xl border-2 border-dashed border-line-strong bg-surface/80 p-5 text-center">
        <motion.div
          className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon icon={Image01Icon} size={24} />
        </motion.div>
        <p className="text-xs font-semibold">عکس اتاق را اینجا رها کن</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
          <motion.div className="h-full rounded-full bg-primary" animate={{ width: ["0%", "100%", "100%"] }} transition={{ duration: 3, repeat: Infinity, times: [0, 0.7, 1] }} />
        </div>
      </div>
    </div>
  );
}

function SegmentVisual() {
  return <PhotoRoom room="bedroom" scanning maxSide={700} />;
}

function PickVisual() {
  const ids = ["p-103", "p-402", "p-501", "p-201"];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % ids.length), 1800);
    return () => clearInterval(t);
  }, [ids.length]);
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-3 px-6">
      {ids.map((id, k) => {
        const p = getProduct(id)!;
        const on = k === i;
        return (
          <motion.div
            key={id}
            animate={{ y: on ? -10 : 0, scale: on ? 1.06 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className={cn("relative flex w-[22%] flex-col gap-2 rounded-2xl border bg-surface p-1.5 shadow-sm", on ? "border-primary shadow-md" : "border-line")}
          >
            <div className="aspect-square rounded-xl" style={textureStyle(p.texture, 36)} />
            <div className="mx-1 mb-1 h-1.5 rounded-full bg-surface-3" />
            {on && (
              <motion.span layoutId="pick-check" className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-primary text-white shadow">
                <Icon icon={CheckmarkCircle02Icon} size={14} />
              </motion.span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Store marquee ───────────────────────── */

export function StoreMarquee() {
  const row = [...stores, ...stores];
  return (
    <section className="border-y border-line bg-surface/60 py-6">
      <div className="container-x flex flex-col items-center gap-5 md:flex-row md:gap-10">
        <p className="shrink-0 text-sm text-muted">
          مورد اعتماد <span className="font-bold text-fg">+۲۴۰</span> فروشگاه در سراسر ایران
        </p>
        <div className="relative w-full overflow-hidden mask-fade-x">
          <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
            {[...row, ...row].map((s, i) => (
              <Link key={i} href={`/stores/${s.slug}`} className="flex shrink-0 items-center gap-2.5 opacity-70 grayscale transition-all hover:opacity-100 hover:grayscale-0">
                <StoreAvatar store={s} size={30} />
                <span className="text-sm font-semibold">{s.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Categories ───────────────────────── */

export function Categories() {
  return (
    <section className="container-x section-y">
      <SectionHeading
        eyebrow="دسته‌بندی‌ها"
        title="هر چیزی که دیوار و کف لازم دارد"
        desc="از رنگ و کاغذ دیواری تا پارکت، کاشی و سنگ — همه از فروشگاه‌های معتبر و قابل امتحان در اتاق."
        action={
          <ButtonLink href="/products" variant="outline">
            همه محصولات
            <Icon icon={ArrowLeft01Icon} size={18} />
          </ButtonLink>
        }
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.map((c, i) => {
          const sample = products.find((p) => p.category === c.slug)!;
          const count = products.filter((p) => p.category === c.slug).length;
          return (
            <Reveal key={c.slug} delay={(i % 4) * 0.06} className={cn(i === 0 || i === 5 ? "md:col-span-2" : "")}>
              <Link href={`/products?category=${c.slug}`} className="group relative block h-52 overflow-hidden rounded-[24px] border border-line md:h-64">
                {/* procedural texture as fallback art; the image slot sits on top */}
                <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform group-hover:scale-[1.06]" style={textureStyle(sample.texture, 90)} />
                <CategoryImage id={c.image} alt={c.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                  <div className="flex flex-col gap-1">
                    <span className="text-lg font-bold">{c.name}</span>
                    <span className="text-xs text-white/75">{c.blurb}</span>
                  </div>
                  <span className="grid size-10 place-items-center rounded-full bg-white/15 backdrop-blur-md transition-all group-hover:bg-white group-hover:text-black">
                    <Icon icon={ArrowLeft01Icon} size={18} />
                  </span>
                </div>
                <span className="absolute start-4 top-4 rounded-full bg-black/35 px-2.5 py-1 text-[11px] text-white backdrop-blur-md">
                  {new Intl.NumberFormat("fa-IR").format(count * 37)} محصول
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/** Category photo slot: hides itself (shows texture art) until the image exists. */
function CategoryImage({ id, alt }: { id: string; alt: string }) {
  const [ok, setOk] = useState(false);
  return (
    <>
      <Image
        src={asset(`/images/${id}.webp`)}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 25vw, 50vw"
        ref={(img) => {
          // the image may finish before hydration, when onLoad has no listener yet
          if (img?.complete && img.naturalWidth) setOk(true);
        }}
        onLoad={() => setOk(true)}
        className={cn("object-cover transition-[opacity,transform,translate,scale] duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]", ok ? "opacity-100" : "opacity-0")}
      />
      {!ok && (
        <span dir="ltr" className="absolute left-4 top-4 rounded-md bg-black/35 px-2 py-0.5 font-mono text-[10px] text-white/80 backdrop-blur">
          {id}
        </span>
      )}
    </>
  );
}

/* ───────────────────────── Featured products ───────────────────────── */

export function FeaturedProducts() {
  const tabs = [{ slug: "all", name: "پرفروش‌ها" }, ...categories.slice(0, 6)];
  const [tab, setTab] = useState("all");
  const list = (tab === "all" ? [...products].sort((a, b) => b.reviews - a.reviews) : products.filter((p) => p.category === tab)).slice(0, 8);

  return (
    <section className="bg-surface/50 section-y">
      <div className="container-x">
        <SectionHeading
          eyebrow="محصولات منتخب"
          title="محبوب‌ترین‌های این هفته"
          desc="محصولاتی که بیشترین بار در اتاق‌ها امتحان شده‌اند."
          action={
            <ButtonLink href="/products" variant="outline">
              مشاهده همه
              <Icon icon={ArrowLeft01Icon} size={18} />
            </ButtonLink>
          }
        />
        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5">
          {tabs.map((t) => (
            <button
              key={t.slug}
              type="button"
              onClick={() => setTab(t.slug)}
              className={cn("relative h-10 shrink-0 rounded-full px-4 text-sm transition-colors", tab === t.slug ? "text-bg" : "border border-line bg-surface text-muted hover:text-fg")}
            >
              {tab === t.slug && <motion.span layoutId="feat-tab" className="absolute inset-0 -z-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{t.name}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

