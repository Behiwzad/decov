"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type CSSProperties } from "react";
import type { Product, Store } from "@/lib/data";
import { categories } from "@/lib/data";
import { ImageSlot } from "@/components/ui/image-slot";
import { ProductCard } from "@/components/product/product-card";
import { PlanBadge, StoreAvatar } from "@/components/ui/bits";
import { Button } from "@/components/ui/button";
import {
  Icon,
  StarIcon,
  Location01Icon,
  CallIcon,
  Link01Icon,
  Tick02Icon,
  PlusSignIcon,
  AiMagicIcon,
  Clock01Icon,
  Store01Icon,
  InstagramIcon,
  TelegramIcon,
} from "@/components/ui/icon";
import { toast } from "@/lib/cart";
import { cn, fa, faCompact, faDecimal } from "@/lib/utils";
import { LogoMark } from "@/components/layout/logo";

/**
 * The per-store mini website. Every registered store gets one at
 * decov.ir/@slug; colours follow the store's brand colour.
 */
export function StoreSite({ store, items }: { store: Store; items: Product[] }) {
  const [tab, setTab] = useState<"products" | "about" | "contact">("products");
  const [following, setFollowing] = useState(false);
  const [cat, setCat] = useState<string>("all");
  const ai = store.plan !== "starter";
  const storeCats = categories.filter((c) => items.some((p) => p.category === c.slug));
  const shown = cat === "all" ? items : items.filter((p) => p.category === cat);
  const link = `decov.ir/@${store.slug}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
    } catch {}
    toast("لینک فروشگاه کپی شد", link);
  };

  return (
    <div style={{ "--brand": store.brand } as CSSProperties}>
      {/* cover */}
      <div className="container-x pt-4 md:pt-6">
        <div className="relative overflow-hidden rounded-[32px]">
          <ImageSlot id={store.cover} alt={`کاور ${store.name}`} className="aspect-[16/9] sm:aspect-[21/7]" tone="warm" priority>
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, color-mix(in oklab, var(--brand) 55%, black) 0%, transparent 70%)", opacity: 0.85 }} />
          </ImageSlot>
          <div dir="ltr" className="glass absolute end-4 top-4 flex items-center gap-2 rounded-full py-1.5 pe-1.5 ps-3 text-xs shadow-sm">
            <span className="font-mono">{link}</span>
            <button type="button" onClick={copy} className="grid size-7 place-items-center rounded-full bg-fg text-bg" aria-label="کپی لینک">
              <Icon icon={Link01Icon} size={14} />
            </button>
          </div>
        </div>

        {/* profile card — floats over the cover's lower edge, so the title never touches the image */}
        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-3 -mt-12 rounded-[28px] border border-line bg-surface p-4 md:mx-8 md:-mt-20 md:p-6"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-5">
              <StoreAvatar store={store} size={88} className="rounded-[26px] ring-1 ring-black/5 max-md:!size-16 max-md:!text-2xl" />
              <div className="flex min-w-0 flex-col gap-1.5">
                <h1 className="flex items-center gap-2 text-xl font-extrabold md:text-[28px] md:leading-tight">
                  <span className="truncate">{store.name}</span>
                  <PlanBadge plan={store.plan} />
                </h1>
                <p className="line-clamp-1 text-sm text-muted">{store.tagline}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="lg"
                onClick={() => setFollowing((f) => !f)}
                className={cn("flex-1 text-white md:min-w-36 md:flex-none", following && "!bg-surface-2 !text-fg")}
                style={following ? undefined : { background: "var(--brand)" }}
              >
                <Icon icon={following ? Tick02Icon : PlusSignIcon} size={18} />
                {following ? "دنبال می‌کنید" : "دنبال کردن"}
              </Button>
              <a href={`tel:${store.phone}`} className="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-fg transition-colors hover:bg-surface-2" aria-label="تماس">
                <Icon icon={CallIcon} size={20} />
              </a>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-5 sm:grid-cols-4 md:mt-6">
            {[
              { v: faDecimal(store.rating), l: `امتیاز · ${fa(store.reviews)} نظر`, star: true },
              { v: faCompact(store.followers + (following ? 1 : 0)), l: "دنبال‌کننده" },
              { v: fa(items.length), l: "محصول" },
              { v: store.city, l: `فعال از ${fa(store.since).replace(/٬/g, "")}`, pin: true },
            ].map((x) => (
              <div key={x.l} className="flex flex-col gap-0.5 rounded-2xl bg-surface-2 px-4 py-3">
                <span className="flex items-center gap-1.5 text-base font-extrabold">
                  {x.star && <Icon icon={StarIcon} size={16} className="fill-warning text-warning" />}
                  {x.pin && <Icon icon={Location01Icon} size={16} className="text-muted" />}
                  {x.v}
                </span>
                <span className="text-xs text-muted">{x.l}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {ai && (
          <div className="mx-2 mt-6 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary-soft px-4 py-3 text-[13px] text-primary md:mx-8">
            <Icon icon={AiMagicIcon} size={20} />
            <span>
              همه محصولات این فروشگاه را می‌توانید با هوش مصنوعی دکووی <b>روی دیوار و کف اتاق خودتان</b> امتحان کنید.
            </span>
          </div>
        )}

        {/* tabs */}
        <div className="sticky top-16 z-30 mt-8 border-b border-line bg-bg/85 backdrop-blur-md md:top-[72px]">
          <div className="flex gap-1 px-2 md:px-8">
            {(
              [
                ["products", "محصولات"],
                ["about", "درباره فروشگاه"],
                ["contact", "تماس و آدرس"],
              ] as const
            ).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setTab(k)} className={cn("relative h-12 px-4 text-sm transition-colors", tab === k ? "font-semibold text-fg" : "text-muted hover:text-fg")}>
                {l}
                {tab === k && <motion.span layoutId="store-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full" style={{ background: "var(--brand)" }} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-x py-8">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="md:px-8">
            {tab === "products" && (
              <div className="flex flex-col gap-6">
                {storeCats.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {[{ slug: "all", name: "همه" }, ...storeCats].map((c) => (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => setCat(c.slug)}
                        className={cn("h-9 rounded-full border px-4 text-[13px] transition-colors", cat === c.slug ? "border-transparent text-white" : "border-line bg-surface text-muted hover:text-fg")}
                        style={cat === c.slug ? { background: "var(--brand)" } : undefined}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
                <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  <AnimatePresence mode="popLayout">
                    {shown.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>
            )}

            {tab === "about" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="flex flex-col gap-4 lg:col-span-7">
                  <h2 className="text-xl font-bold">درباره {store.name}</h2>
                  <p className="text-[15px] leading-9 text-muted">{store.about}</p>
                  <div className="mt-2 grid grid-cols-3 gap-3">
                    {[
                      { v: fa(store.since).replace(/٬/g, ""), l: "سال تأسیس" },
                      { v: fa(items.length), l: "محصول فعال" },
                      { v: faDecimal(store.rating), l: "رضایت مشتری" },
                    ].map((s) => (
                      <div key={s.l} className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4">
                        <span className="text-2xl font-extrabold" style={{ color: "var(--brand)" }}>
                          {s.v}
                        </span>
                        <span className="text-xs text-muted">{s.l}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <ImageSlot id={`${store.cover}`} alt={store.name} className="aspect-[4/3] rounded-[28px] lg:col-span-5" tone="warm" />
              </div>
            )}

            {tab === "contact" && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="flex flex-col gap-3 lg:col-span-5">
                  {[
                    { i: CallIcon, l: "تلفن", v: store.phone },
                    { i: Location01Icon, l: "آدرس", v: store.address },
                    { i: Clock01Icon, l: "ساعت کاری", v: "شنبه تا پنجشنبه، ۹ تا ۲۰" },
                    { i: Store01Icon, l: "لینک فروشگاه", v: link },
                  ].map((x) => (
                    <div key={x.l} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
                      <span className="grid size-11 place-items-center rounded-xl text-white" style={{ background: "var(--brand)" }}>
                        <Icon icon={x.i} size={20} />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-muted">{x.l}</span>
                        <span className="text-sm font-medium">{x.v}</span>
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    {[InstagramIcon, TelegramIcon].map((ic, i) => (
                      <a key={i} href="#" className="grid size-11 place-items-center rounded-xl border border-line bg-surface text-muted hover:text-fg" aria-label="شبکه اجتماعی">
                        <Icon icon={ic} size={19} />
                      </a>
                    ))}
                  </div>
                </div>
                {/* stylised map */}
                <div className="relative min-h-80 overflow-hidden rounded-[28px] border border-line bg-surface-2 lg:col-span-7">
                  <div className="absolute inset-0 bg-grid" />
                  <svg className="absolute inset-0 h-full w-full text-line-strong" preserveAspectRatio="none" viewBox="0 0 400 300" aria-hidden>
                    <path d="M0 120 C 120 100 200 180 400 140" stroke="currentColor" strokeWidth="14" fill="none" />
                    <path d="M180 0 C 170 120 240 200 220 300" stroke="currentColor" strokeWidth="10" fill="none" />
                    <path d="M0 240 L 400 210" stroke="currentColor" strokeWidth="6" fill="none" />
                  </svg>
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="flex flex-col items-center">
                      <StoreAvatar store={store} size={48} className="ring-4 ring-surface" />
                      <span className="mt-1 h-3 w-0.5" style={{ background: "var(--brand)" }} />
                    </motion.div>
                  </div>
                  <span className="absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full opacity-20" style={{ background: "var(--brand)" }} />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="container-x">
        <div className="flex items-center justify-center gap-2 border-t border-line pt-6 text-xs text-subtle">
          <LogoMark size={18} />
          این فروشگاه با دکووی ساخته شده است
        </div>
      </div>
    </div>
  );
}
