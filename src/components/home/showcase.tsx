"use client";

import Link from "next/link";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PhotoRoom } from "@/components/room/photo-room";
import { ButtonLink } from "@/components/ui/button";
import { PlanBadge, Rating, SectionHeading, StoreAvatar } from "@/components/ui/bits";
import { ImageSlot } from "@/components/ui/image-slot";
import { Reveal, Stagger, StaggerItem, ease } from "@/components/ui/motion";
import {
  Icon,
  AiMagicIcon,
  ArrowLeft01Icon,
  ChartLineData01Icon,
  Globe02Icon,
  Link01Icon,
  Location01Icon,
  Wallet01Icon,
  Tick02Icon,
} from "@/components/ui/icon";
import { getProduct, getStore, productsOfStore, stores, type Product } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { cn, fa, faCompact, toman } from "@/lib/utils";

/* ───────────────────────── Before / After ───────────────────────── */

const scenarios = [
  { id: "warm", name: "گرم و طبیعی", wall: "p-105", floor: "p-402" },
  { id: "stone", name: "مینیمال سنگی", wall: "p-106", floor: "p-601" },
  { id: "persian", name: "سنتی ایرانی", wall: "p-104", floor: "p-501" },
  { id: "nordic", name: "اسکاندیناوی", wall: "p-202", floor: "p-403" },
];

export function CompareSection() {
  const [sid, setSid] = useState(scenarios[0].id);
  const sc = scenarios.find((s) => s.id === sid)!;
  const wall = getProduct(sc.wall)!;
  const floor = getProduct(sc.floor)!;
  const fin = (p: Product) => ({ key: p.id, texture: p.texture, scale: p.scale });

  const frame = useRef<HTMLDivElement>(null);
  const inView = useInView(frame, { once: true, margin: "-120px" });
  // paint every scenario ahead of time (once the section is near) so switching tabs is instant
  const near = useInView(frame, { once: true, margin: "800px" });
  const pos = useMotionValue(50);
  const [p, setP] = useState(50);
  useMotionValueEvent(pos, "change", setP);
  const dragging = useRef(false);
  const touched = useRef(false);

  // teach the gesture once: sweep the handle when first visible
  useEffect(() => {
    if (!inView) return;
    const c = animate(pos, [50, 22, 78, 50], { duration: 2.6, ease: "easeInOut", delay: 0.4 });
    return () => c.stop();
  }, [inView, pos]);

  const move = (x: number) => {
    const r = frame.current!.getBoundingClientRect();
    pos.set(Math.min(97, Math.max(3, ((x - r.left) / r.width) * 100)));
  };

  return (
    <section className="container-x section-y">
     <div className="relative overflow-hidden rounded-[40px] bg-primary-deep px-4 py-16 text-white sm:px-8 md:px-12 md:py-20">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(rgb(255_255_255/.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.06)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      <SectionHeading
        center
        tone="inverse"
        className="relative"
        eyebrow="قبل و بعد"
        title="یک اتاق، بی‌نهایت سناریو"
        desc="سمت راست اتاقِ فعلی است؛ سمت چپ همان اتاق با محصولات واقعی فروشگاه‌ها. دستگیره را بکش و سناریوها را عوض کن."
      />

      {/* scenario switcher */}
      <Reveal className="relative mb-6 flex justify-center">
        <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-white/15 bg-white/[.06] p-1">
          {scenarios.map((s) => {
            const w = getProduct(s.wall)!;
            const f = getProduct(s.floor)!;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSid(s.id)}
                className={cn("relative flex h-11 shrink-0 items-center gap-2.5 rounded-xl ps-2 pe-4 text-sm transition-colors", sid === s.id ? "text-neutral-950" : "text-white/70 hover:text-white")}
              >
                {sid === s.id && <motion.span layoutId="scenario" className="absolute inset-0 rounded-xl bg-white" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative flex">
                  <span className="size-6 rounded-md ring-2 ring-white/80" style={textureStyle(w.texture, 18)} />
                  <span className="-ms-2 size-6 rounded-md ring-2 ring-white/80" style={textureStyle(f.texture, 18)} />
                </span>
                <span className="relative font-medium">{s.name}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      <Reveal className="relative">
        <div
          ref={frame}
          className="relative aspect-[4/3] cursor-ew-resize touch-none select-none overflow-hidden rounded-[28px] ring-1 ring-white/15 md:aspect-[16/8]"
          onPointerDown={(e) => {
            dragging.current = true;
            touched.current = true;
            pos.stop();
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            move(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && move(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
        >
          {/* AFTER (full) — all scenarios pre-painted, cross-faded on switch */}
          {near &&
            scenarios.map((s) => (
              <div key={s.id} className="absolute inset-0 transition-opacity duration-300 ease-out" style={{ opacity: s.id === sid ? 1 : 0 }}>
                <PhotoRoom room="living" wall={fin(getProduct(s.wall)!)} floor={fin(getProduct(s.floor)!)} />
              </div>
            ))}

          {/* BEFORE (clipped, right side) */}
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${p}%)` }}>
            <PhotoRoom room="living" />
          </div>

          {/* handle */}
          <div className="pointer-events-none absolute inset-y-0 w-px bg-white/90 shadow-[0_0_0_1px_rgb(0_0_0/.06),0_0_24px_rgb(255_255_255/.6)]" style={{ left: `${p}%` }}>
            <div className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-neutral-900 shadow-lg ring-4 ring-white/40">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
              </svg>
            </div>
          </div>

          {/* BEFORE label — the customer's own room has no price */}
          <div className="glass pointer-events-none absolute right-4 top-4 flex items-center gap-2 rounded-full text-fg border border-line px-3 py-1.5 text-xs font-medium shadow-sm">
            <span className="size-2 rounded-full bg-subtle" />
            قبل · اتاق فعلی شما
          </div>
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-md">
            <Icon icon={AiMagicIcon} size={14} />
            بعد · {sc.name}
          </div>

          {/* AFTER card — only the new products are priced */}
          <AnimatePresence mode="wait">
            <motion.div
              key={sc.id}
              initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              transition={{ duration: 0.45, ease }}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute bottom-4 left-4 hidden w-[320px] cursor-default flex-col gap-1 rounded-2xl bg-surface p-2 text-fg ring-1 ring-black/5 md:flex"
            >
              <span className="px-2 pb-1 pt-1.5 text-[11px] font-medium text-subtle">محصولات این طرح</span>
              {[
                { s: "دیوار", p: wall, dot: "bg-primary" },
                { s: "کف", p: floor, dot: "bg-accent" },
              ].map(({ s, p: prod, dot }) => (
                <Link key={prod.id} href={`/products/${prod.id}`} className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-2">
                  <span className="size-11 shrink-0 rounded-lg ring-1 ring-black/5" style={textureStyle(prod.texture, 36)} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-1.5 text-[11px] text-muted">
                      <span className={cn("size-1.5 rounded-full", dot)} />
                      {s} · {getStore(prod.store)!.name}
                    </span>
                    <span className="truncate text-[13px] font-semibold">{prod.name}</span>
                  </span>
                  <span className="text-end text-xs font-bold">
                    {fa(prod.price)}
                    <span className="block text-[10px] font-normal text-subtle">تومان / {prod.unit}</span>
                  </span>
                </Link>
              ))}
              <ButtonLink href={`/visualizer?room=living&wall=${wall.id}&floor=${floor.id}`} size="sm" className="mt-1 w-full">
                <Icon icon={AiMagicIcon} size={16} />
                این طرح را روی اتاق خودم ببینم
              </ButtonLink>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>

      {/* mobile product list */}
      <div className="relative mt-4 grid gap-2 md:hidden">
        {[wall, floor].map((prod) => (
          <Link key={prod.id} href={`/products/${prod.id}`} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[.06] p-2">
            <span className="size-10 rounded-lg" style={textureStyle(prod.texture, 32)} />
            <span className="flex-1 truncate text-sm font-medium">{prod.name}</span>
            <span className="text-xs font-bold">{toman(prod.price)}</span>
          </Link>
        ))}
      </div>
     </div>
    </section>
  );
}

/* ───────────────────────── Stores spotlight ───────────────────────── */

export function StoresShowcase() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const s = stores[i];
  const items = productsOfStore(s.slug).slice(0, 4);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % stores.length), 5000);
    return () => clearTimeout(t);
  }, [i, paused]);

  return (
    <section className="section-y">
      <div className="container-x">
        <SectionHeading
          eyebrow="فروشگاه‌ها"
          title="فروشگاه‌های برتر دکووی"
          desc="هر فروشگاه سایت اختصاصی خودش را دارد؛ سر بزن، دنبال کن و محصولاتش را در اتاقت امتحان کن."
          action={
            <ButtonLink href="/stores" variant="outline">
              همه فروشگاه‌ها
              <Icon icon={ArrowLeft01Icon} size={18} />
            </ButtonLink>
          }
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          {/* spotlight */}
          <Reveal className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={s.slug}
                initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
                transition={{ duration: 0.5, ease }}
                className="flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-surface"
              >
                <ImageSlot id={s.cover} alt={s.name} className="aspect-[21/9]" tone="warm">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 flex items-end gap-4 text-white">
                    <StoreAvatar store={s} size={72} className="rounded-[22px] ring-4 ring-white/90" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1 pb-1">
                      <h3 className="flex items-center gap-1.5 text-xl font-extrabold md:text-2xl">
                        {s.name}
                        <PlanBadge plan={s.plan} />
                      </h3>
                      <p className="truncate text-sm text-white/80">{s.tagline}</p>
                    </div>
                  </div>
                </ImageSlot>
                <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted">
                    <Rating value={s.rating} count={s.reviews} className="text-[13px]" />
                    <span className="flex items-center gap-1">
                      <Icon icon={Location01Icon} size={15} /> {s.city}
                    </span>
                    <span>
                      <b className="text-fg">{faCompact(s.followers)}</b> دنبال‌کننده
                    </span>
                    {s.plan !== "starter" && (
                      <span className="flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-medium text-primary">
                        <Icon icon={AiMagicIcon} size={13} /> امتحان در اتاق
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {items.map((p, k) => (
                      <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + k * 0.06, duration: 0.4 }}>
                        <Link href={`/products/${p.id}`} className="group flex flex-col gap-2">
                          <span className="aspect-square overflow-hidden rounded-2xl ring-1 ring-line">
                            <span className="block h-full w-full transition-transform duration-500 group-hover:scale-110" style={textureStyle(p.texture, 48)} />
                          </span>
                          <span className="truncate text-xs font-medium">{p.name}</span>
                          <span className="-mt-1 text-[11px] font-bold text-muted">{toman(p.price)}</span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-auto flex gap-2">
                    <ButtonLink href={`/stores/${s.slug}`} className="flex-1 text-white" style={{ background: s.brand }}>
                      ورود به فروشگاه
                      <Icon icon={ArrowLeft01Icon} size={18} />
                    </ButtonLink>
                    <span dir="ltr" className="hidden items-center rounded-xl border border-line px-3 font-mono text-xs text-muted sm:flex">
                      decov.ir/@{s.slug}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </Reveal>

          {/* list */}
          <Stagger className="flex flex-col gap-2 lg:col-span-5">
            {stores.map((st, k) => {
              const on = k === i;
              return (
                <StaggerItem key={st.slug}>
                  <button
                    type="button"
                    onClick={() => setI(k)}
                    onPointerEnter={() => setI(k)}
                    className={cn(
                      "relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border p-2.5 text-start transition-all duration-300",
                      on ? "border-line-strong bg-surface" : "border-transparent hover:border-line hover:bg-surface/60",
                    )}
                  >
                    <StoreAvatar store={st} size={44} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex min-w-0 items-center gap-1 text-sm font-bold">
                        <span className="truncate">{st.name}</span>
                        <PlanBadge plan={st.plan} compact />
                      </span>
                      <span className="truncate text-xs text-muted">
                        {st.city} · {fa(productsOfStore(st.slug).length)} محصول
                      </span>
                    </span>
                    <Rating value={st.rating} />
                    <Icon icon={ArrowLeft01Icon} size={16} className={cn("transition-all", on ? "text-fg" : "text-subtle opacity-0")} />
                    {on && !paused && (
                      <motion.span
                        key={`bar-${i}`}
                        className="absolute bottom-0 start-0 h-0.5"
                        style={{ background: st.brand }}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 5, ease: "linear" }}
                      />
                    )}
                  </button>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── For business (bento) ───────────────────────── */

export function ForBusiness() {
  return (
    <section className="section-y relative bg-accent-soft/70">
     <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_0%,color-mix(in_oklab,var(--accent)_14%,transparent),transparent_70%)]" />
     <div className="container-x relative">
      <SectionHeading
        eyebrow="ویژه فروشگاه‌ها"
        title={
          <>
            فروشگاهت را بساز؛ بگذار مشتری <span className="text-accent">ببیند</span> و بخرد.
          </>
        }
        desc="دکووی برای هر فروشگاه یک سایت اختصاصی می‌سازد و محصولاتش را به هوش مصنوعی امتحان در اتاق وصل می‌کند."
        action={
          <div className="flex gap-2">
            <ButtonLink href="/pricing" variant="inverse">
              ثبت فروشگاه
            </ButtonLink>
            <ButtonLink href="/pricing#plans" variant="outline">
              تعرفه‌ها
            </ButtonLink>
          </div>
        }
      />

      <Stagger className="grid grid-cols-1 gap-4 lg:grid-cols-6">
        <StaggerItem className="lg:col-span-4 lg:row-span-2">
          <BentoCard icon={Link01Icon} title="سایت فروشگاهی با لینک اختصاصی" desc="در چند دقیقه صفحه فروشگاه خودت را داشته باش و لینکش را همه‌جا به اشتراک بگذار." className="h-full">
            <StorefrontDemo />
          </BentoCard>
        </StaggerItem>
        <StaggerItem className="lg:col-span-2">
          <BentoCard icon={AiMagicIcon} title="امتحان در اتاق" desc="مشتری محصولت را روی دیوار و کف خودش می‌بیند.">
            <TryOnDemo />
          </BentoCard>
        </StaggerItem>
        <StaggerItem className="lg:col-span-2">
          <BentoCard icon={ChartLineData01Icon} title="آمار بازدید و امتحان" desc="ببین کدام محصول بیشتر دیده و خریده شده.">
            <ChartDemo />
          </BentoCard>
        </StaggerItem>
        <StaggerItem className="lg:col-span-3">
          <BentoCard icon={Globe02Icon} title="حضور در بازار دکووی" desc="محصولاتت در جستجو و پیشنهادهای دکووی به هزاران خریدار نمایش داده می‌شود.">
            <ReachDemo />
          </BentoCard>
        </StaggerItem>
        <StaggerItem className="lg:col-span-3">
          <BentoCard icon={Wallet01Icon} title="بدون کمیسیون؛ فقط اشتراک" desc="از فروش تو چیزی کم نمی‌کنیم. ۱۴ روز اول هم رایگان است.">
            <div className="flex items-end justify-between gap-4 pt-2">
              <div className="flex flex-col">
                <span className="text-xs text-subtle">شروع از</span>
                <span className="text-3xl font-extrabold tracking-tight">
                  {fa(490_000)} <span className="text-sm font-medium text-muted">تومان / ماه</span>
                </span>
              </div>
              <ButtonLink href="/pricing#plans" size="sm" variant="inverse">
                مشاهده پلن‌ها
              </ButtonLink>
            </div>
          </BentoCard>
        </StaggerItem>
      </Stagger>
     </div>
    </section>
  );
}

function BentoCard({ icon, title, desc, children, className }: { icon: Parameters<typeof Icon>[0]["icon"]; title: string; desc: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("group relative flex h-full flex-col gap-5 overflow-hidden rounded-[28px] border border-line bg-surface p-5 shadow-xs transition-shadow duration-300 hover:shadow-md md:p-6", className)}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fg text-bg">
          <Icon icon={icon} size={19} />
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="text-[15px] font-bold">{title}</h3>
          <p className="text-[13px] leading-6 text-muted">{desc}</p>
        </div>
      </div>
      <div className="relative flex-1">{children}</div>
    </div>
  );
}

function useCycle(length: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % length), ms);
    return () => clearInterval(t);
  }, [length, ms]);
  return i;
}

function StorefrontDemo() {
  const pro = stores.filter((s) => s.plan === "pro");
  const i = useCycle(pro.length, 4200);
  const s = pro[i];
  const items = productsOfStore(s.slug).slice(0, 3);

  return (
    <div className="h-full overflow-hidden rounded-2xl border border-line bg-bg shadow-md">
      {/* browser chrome */}
      <div className="flex items-center gap-3 border-b border-line bg-surface-2/70 px-3 py-2.5">
        <div className="flex gap-1.5" dir="ltr">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div dir="ltr" className="flex h-7 flex-1 items-center justify-center overflow-hidden rounded-lg bg-surface px-3 font-mono text-[11px] text-muted ring-1 ring-line">
          <span>decov.ir/@</span>
          <AnimatePresence mode="wait">
            <motion.span key={s.slug} className="font-semibold text-fg" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }}>
              {s.slug}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={s.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="p-3">
          <ImageSlot id={s.cover} alt="" label={false} className="h-28 rounded-xl md:h-36" tone="warm">
            <div className="absolute inset-0" style={{ background: `linear-gradient(to top, color-mix(in oklab, ${s.brand} 60%, black), transparent 75%)` }} />
          </ImageSlot>
          <div className="flex items-center gap-3 px-1 pt-3">
            <StoreAvatar store={s} size={44} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-1 text-sm font-bold">
                {s.name}
              </span>
              <span className="truncate text-[11px] text-muted">{s.tagline}</span>
            </div>
            <span className="shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-medium text-white" style={{ background: s.brand }}>
              دنبال کردن
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {items.map((p) => (
              <div key={p.id} className="flex flex-col gap-1.5 rounded-xl border border-line bg-surface p-1.5">
                <div className="aspect-[4/3] rounded-lg" style={textureStyle(p.texture, 36)} />
                <span className="truncate px-0.5 text-[10px] font-medium">{p.name}</span>
                <span className="px-0.5 text-[10px] font-bold text-muted">{fa(p.price)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function TryOnDemo() {
  const ids = ["p-401", "p-501", "p-602", "p-703"];
  const i = useCycle(ids.length, 2400);
  const p = getProduct(ids[i])!;
  return (
    <div className="relative h-44 overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-surface to-surface-2">
      <PhotoRoom room="bedroom" floor={{ key: p.id, texture: p.texture, scale: p.scale }} maxSide={700} />
      <AnimatePresence mode="wait">
        <motion.span
          key={p.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="glass absolute bottom-2 start-2 flex items-center gap-1.5 rounded-full border border-line py-1 pe-2.5 ps-1 text-[10px] font-medium shadow-sm"
        >
          <span className="size-4 rounded-full" style={textureStyle(p.texture, 14)} />
          {p.name}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function ChartDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true });
  const bars = [38, 52, 44, 66, 58, 80, 94];
  return (
    <div ref={ref} className="flex h-44 flex-col justify-between rounded-2xl border border-line bg-surface-2/60 p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-muted">امتحان در اتاق · ۷ روز</span>
        <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-bold text-success">
          <Icon icon={Tick02Icon} size={11} strokeWidth={3} />
          ٪۳۴+
        </span>
      </div>
      <div className="flex h-24 items-end gap-1.5">
        {bars.map((h, k) => (
          <motion.span
            key={k}
            className={cn("flex-1 rounded-t-md", k === bars.length - 1 ? "bg-primary" : "bg-primary/25")}
            initial={{ height: "4%" }}
            animate={{ height: on ? `${h}%` : "4%" }}
            transition={{ delay: 0.2 + k * 0.07, duration: 0.8, ease }}
          />
        ))}
      </div>
    </div>
  );
}

function ReachDemo() {
  const queries = ["پارکت بلوط", "کاغذ دیواری هندسی", "کاشی سنتی آشپزخانه", "رنگ سبز زیتونی", "سنگ مرمر سفید", "وینیل ضدآب"];
  const row = [...queries, ...queries];
  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden mask-fade-x">
        <div className="flex w-max animate-marquee gap-2">
          {[...row, ...row].map((q, k) => (
            <span key={k} className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs text-muted">
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              {q}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 divide-x divide-x-reverse divide-line rounded-2xl border border-line text-center">
        {[
          { v: "۱۲۰ هزار", l: "بازدید ماهانه" },
          { v: "۱۸ هزار", l: "امتحان در اتاق" },
          { v: "۴٫۸", l: "رضایت خریداران" },
        ].map((x) => (
          <div key={x.l} className="flex flex-col gap-0.5 py-3">
            <span className="text-base font-extrabold">{x.v}</span>
            <span className="text-[11px] text-muted">{x.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
