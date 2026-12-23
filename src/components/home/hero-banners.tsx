"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Banner } from "@/content/home";
import { ImageSlot } from "@/components/ui/image-slot";
import { Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import { textureStyle } from "@/lib/texture";
import { fa } from "@/lib/utils";

const PERIOD = 6000;
const arrow = "grid size-9 place-items-center rounded-full bg-white text-violet-950 shadow-md transition-[background-color,color,scale] duration-200 hover:scale-105 hover:bg-primary-solid hover:text-white active:scale-95 sm:size-10";

/** Main banner carousel. Autoplay waits while hovered or focused, and ends once the visitor takes over. */
export function HeroBanners({ banners }: { banners: Banner[] }) {
  const track = useRef<HTMLDivElement>(null);
  const target = useRef(0); // where the last command is heading; `index` lags behind it while scrolling
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + banners.length) % banners.length;
    target.current = next;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: -next * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  const pick = (i: number) => {
    setPlaying(false);
    go(i);
  };

  useEffect(() => {
    if (!playing || held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const el = track.current;
      if (!el || document.hidden) return;
      const next = (target.current + 1) % banners.length;
      target.current = next;
      el.scrollTo({ left: -next * el.clientWidth, behavior: "smooth" });
    }, PERIOD);
    return () => clearInterval(t);
  }, [playing, held, index, banners.length]);

  return (
    <section
      aria-roledescription="اسلایدر"
      aria-label="بنرهای فروشگاه‌ها و محصولات"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlurCapture={() => setHeld(false)}
      className="relative h-full overflow-hidden rounded-3xl"
    >
      <div
        ref={track}
        onTouchStart={() => setPlaying(false)}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
        }}
        onScrollEnd={(e) => {
          const el = e.currentTarget;
          target.current = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
        }}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
      >
        {banners.map((b, i) => (
          <BannerCard key={b.id} banner={b} size="lg" priority={i === 0} hidden={i !== index} sizes="(min-width: 1280px) 900px, 100vw" className="aspect-[4/3] w-full shrink-0 snap-start sm:aspect-[2/1] lg:aspect-auto lg:h-full" />
        ))}
      </div>

      <div className="absolute end-3 top-3 flex items-center gap-2 sm:end-5 sm:top-auto sm:bottom-5">
        <button type="button" aria-label="بنر قبلی" onClick={() => pick(target.current - 1)} className={arrow}>
          <Icon icon={ArrowRight01Icon} size={18} />
        </button>
        <button type="button" aria-label="بنر بعدی" onClick={() => pick(target.current + 1)} className={arrow}>
          <Icon icon={ArrowLeft01Icon} size={18} />
        </button>
        <div className="ms-1 flex">
          {banners.map((b, i) => (
            <button key={b.id} type="button" onClick={() => pick(i)} aria-label={`بنر ${fa(i + 1)}: ${b.title}`} aria-current={i === index} className="group/dot grid h-9 min-w-6 place-items-center">
              <span className={cx("h-2 rounded-full transition-[width,background-color] duration-300", i === index ? "w-6 bg-white" : "w-2 bg-white/55 group-hover/dot:bg-white")} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Photo banner. The photo stays clean; its copy sits on a small frosted plate. */
export function BannerCard({ banner: b, size = "md", priority, hidden, sizes, className }: { banner: Banner; size?: "sm" | "md" | "lg"; priority?: boolean; hidden?: boolean; sizes: string; className?: string }) {
  const lg = size === "lg";
  return (
    <Link href={b.href} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden} className={cx("group relative block overflow-hidden -outline-offset-2", !lg && "rounded-3xl", className)}>
      {b.image && <ImageSlot id={b.image} alt="" label={false} priority={priority} sizes={sizes} className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]" />}
      {b.texture && <span aria-hidden className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.03]" style={textureStyle(b.texture, 170)} />}
      {/* a soft shade for the slider controls, on the photo and behind the plate */}
      {lg && <span aria-hidden className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-black/45 to-transparent sm:top-auto sm:bottom-0 sm:h-32 sm:bg-linear-to-t" />}
      <span className={cx("glass absolute flex flex-col", lg ? "inset-x-3 bottom-3 gap-1 rounded-2xl p-4 sm:end-auto sm:start-4 sm:bottom-4 sm:w-80 sm:gap-2 sm:p-6" : "inset-x-2 bottom-2 gap-0.5 rounded-xl px-3 py-2.5 md:px-4")}>
        {lg && <span className="text-sm text-primary">{b.kicker}</span>}
        <span className={cx("text-balance font-bold text-fg", lg ? "text-2xl sm:text-3xl" : size === "md" ? "text-lg" : "truncate text-base")}>{b.title}</span>
        <span className={cx("text-fg/90", lg ? "text-base" : "truncate text-xs md:text-sm")}>{b.text}</span>
        {lg && <span className="action mt-3 hidden h-10 w-fit items-center rounded-lg px-3.5 text-sm font-medium text-primary-fg sm:inline-flex">{b.cta}</span>}
      </span>
    </Link>
  );
}
