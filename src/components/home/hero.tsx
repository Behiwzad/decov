"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PhotoRoom } from "@/components/room/photo-room";
import { ArchBackdrop } from "@/components/ui/arch-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow, StoreAvatar } from "@/components/ui/bits";
import { Icon, AiMagicIcon, ArrowLeft01Icon, CheckmarkCircle02Icon, ScanIcon } from "@/components/ui/icon";
import { ImageSlot } from "@/components/ui/image-slot";
import { getProduct, getStore, type Product, type Surface } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { cn, toman } from "@/lib/utils";

// scripted demo: [surface, productId]
const script: [Surface, string][] = [
  ["floor", "p-402"],
  ["wall", "p-103"],
  ["floor", "p-601"],
  ["wall", "p-201"],
  ["floor", "p-401"],
  ["wall", "p-101"],
];
const swatches = Array.from(new Set(script.map(([, id]) => id)));

const fin = (p: Product | null) => (p ? { key: p.id, texture: p.texture, scale: p.scale } : null);
// the hero renders still: no entrance blur when navigating back home
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const enter = (_d = 0) => ({});

export function Hero() {
  const [step, setStep] = useState(-1);
  const [wall, setWall] = useState<Product | null>(null);
  const [floor, setFloor] = useState<Product | null>(null);
  const scanning = step < 0;

  useEffect(() => {
    const t = setTimeout(() => setStep(0), 2400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (step < 0) return;
    const [s, id] = script[step % script.length];
    const p = getProduct(id)!;
    if (s === "wall") setWall(p);
    else setFloor(p);
    const t = setTimeout(() => setStep((x) => x + 1), 3400);
    return () => clearTimeout(t);
  }, [step]);

  const active = step >= 0 ? script[step % script.length] : null;
  const current = active ? getProduct(active[1])! : null;
  const store = current ? getStore(current.store)! : null;

  return (
    <section className="relative overflow-hidden border-b border-line">
      <ArchBackdrop />

      <div className="container-x grid items-center gap-12 pb-20 pt-12 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:pb-24">
        {/* copy */}
        <div className="relative flex flex-col items-start lg:col-span-5">
          {/* a soft page-coloured halo so the pattern recedes behind the copy */}
          <div aria-hidden className="pointer-events-none absolute -inset-x-20 -inset-y-16 -z-10 [background:radial-gradient(closest-side,var(--bg)_62%,color-mix(in_oklab,var(--bg)_70%,transparent)_80%,transparent)]" />
          <motion.div {...enter()}>
            <Eyebrow>نسل جدید دکووی · با هوش مصنوعی</Eyebrow>
          </motion.div>
          <motion.h1
            {...enter(0.06)}
            className="mt-6 text-balance-fa text-[40px] font-extrabold leading-[1.25] tracking-tight sm:text-[52px] xl:text-[60px]"
          >
            دیوار و کف خانه‌ات را <span className="text-primary">قبل از خرید</span> ببین.
          </motion.h1>
          <motion.p {...enter(0.14)} className="mt-6 max-w-[34rem] text-base leading-8 text-muted md:text-[17px]">
            یک عکس از اتاقت کافی است؛ هوش مصنوعی دکووی دیوار و کف را جدا می‌کند تا محصولات واقعیِ فروشگاه‌ها را همان‌جا امتحان کنی و مستقیم بخری.
          </motion.p>
          <motion.div {...enter(0.22)} className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/visualizer" size="lg">
              <Icon icon={AiMagicIcon} size={20} />
              امتحان رایگان در اتاق
            </ButtonLink>
            <ButtonLink href="/products" size="lg" variant="outline">
              مشاهده محصولات
              <Icon icon={ArrowLeft01Icon} size={18} />
            </ButtonLink>
          </motion.div>
          <motion.div {...enter(0.3)} className="mt-10 flex w-full items-center gap-4 border-t border-line pt-6">
            <div className="flex [&>*+*]:-ms-2">
              {["avatar-1", "avatar-2", "avatar-3", "avatar-4"].map((a) => (
                <ImageSlot key={a} id={a} alt="" label={false} sizes="36px" priority className="size-9 rounded-full ring-2 ring-bg" />
              ))}
            </div>
            <p className="text-[13px] leading-6 text-muted">
              <span className="font-bold text-fg">+۱۲ هزار اتاق</span> تا امروز
              <br />
              با دکووی طراحی شده
            </p>
            <Link href="/stores" className="ms-auto hidden items-center gap-2 text-[13px] text-muted transition-colors hover:text-fg sm:flex">
              <span className="flex [&>*+*]:-ms-1.5">
                {["rangara", "parquet-novin", "mehregan-tile"].map((s) => (
                  <StoreAvatar key={s} store={getStore(s)!} size={24} className="ring-2 ring-bg" />
                ))}
              </span>
              <span>
                <b className="text-fg">+۲۴۰</b> فروشگاه
              </span>
            </Link>
          </motion.div>
        </div>

        {/* visual: a small bento collage */}
        <div className="grid grid-cols-6 gap-3 lg:col-span-7">
          <motion.div {...enter(0.1)} className="relative col-span-6 aspect-[16/11] overflow-hidden rounded-[28px] border border-line bg-surface-3">
            <PhotoRoom room="living" wall={fin(wall)} floor={fin(floor)} scanning={scanning} selected={active?.[0] ?? null} labels={!scanning} />

            <div className="absolute start-3 top-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              <AnimatePresence mode="wait" initial={false}>
                {scanning ? (
                  <motion.span key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                    <Icon icon={ScanIcon} size={15} className="animate-pulse" />
                    در حال تشخیص دیوار و کف…
                  </motion.span>
                ) : (
                  <motion.span key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                    <Icon icon={CheckmarkCircle02Icon} size={15} className="text-[#5ee39a]" />
                    دیوار و کف جدا شد
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* material picker */}
          <motion.div {...enter(0.2)} className="col-span-6 flex flex-col gap-4 rounded-[24px] border border-line bg-surface p-4 sm:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">متریال اعمال‌شده</span>
              {active && (
                <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", active[0] === "wall" ? "bg-primary-soft text-primary" : "bg-accent-soft text-accent")}>
                  {active[0] === "wall" ? "دیوار" : "کف"}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {swatches.map((id) => {
                const p = getProduct(id)!;
                const on = current?.id === id;
                return (
                  <span key={id} className={cn("relative aspect-square flex-1 rounded-xl ring-1 ring-black/10 transition-transform duration-500", on && "scale-[1.04]")}>
                    <span className="absolute inset-0 rounded-xl" style={textureStyle(p.texture, 30)} />
                    {on && <motion.span layoutId="hero-swatch" className="absolute -inset-1 rounded-[14px] border-2 border-fg" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                  </span>
                );
              })}
            </div>
            <div className="flex h-10 items-center justify-between gap-3">
              <AnimatePresence mode="wait">
                {current && store ? (
                  <motion.div key={current.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }} className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-bold">{current.name}</span>
                    <span className="truncate text-xs text-muted">{store.name}</span>
                  </motion.div>
                ) : (
                  <motion.span key="none" className="text-sm text-subtle">در انتظار تشخیص…</motion.span>
                )}
              </AnimatePresence>
              {current && <span className="shrink-0 text-sm font-extrabold">{toman(current.price)}</span>}
            </div>
          </motion.div>

          {/* accuracy — the colour accent of the hero */}
          <motion.div {...enter(0.28)} className="relative col-span-2 hidden flex-col gap-3 overflow-hidden rounded-[24px] bg-primary p-4 text-white sm:flex">
            <svg viewBox="0 0 100 100" className="absolute -end-8 -top-8 size-32 text-white/10" aria-hidden>
              <path d="M50 8 92 30v40L50 92 8 70V30Z" fill="none" stroke="currentColor" strokeWidth="5" />
              <path d="M50 8v42m0 0 42-20M50 50 8 30m42 20v42" fill="none" stroke="currentColor" strokeWidth="5" />
            </svg>
            <span className="relative flex items-center gap-1.5 text-xs font-medium text-white/85">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-white/70" />
                <span className="relative size-2 rounded-full bg-white" />
              </span>
              دقت تفکیک سطوح
            </span>
            <span className="relative text-[40px] font-extrabold leading-none">۹۸٪</span>
            <div className="relative flex flex-col gap-1.5">
              {[
                ["دیوار", 98.6, "bg-white"],
                ["کف", 97.4, "bg-[#ffb27a]"],
              ].map(([k, v, c]) => (
                <div key={k as string} className="flex items-center gap-2 text-[10px] text-white/80">
                  <span className="w-7 shrink-0">{k}</span>
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                    <motion.span className={cn("block h-full rounded-full", c as string)} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 1.4, delay: 0.6, ease: [0.22, 1, 0.36, 1] }} />
                  </span>
                </div>
              ))}
            </div>
            <span className="relative mt-auto border-t border-white/15 pt-2 font-sans text-[10px] tracking-wide text-white/70">SegFormer · on-device</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
