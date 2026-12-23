"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, ArrowLeft01Icon, ArrowRight01Icon } from "./icon";
import { cx } from "@/lib/cx";

/**
 * Horizontal shelf. Native scrolling with snap points (touch, trackpad and
 * keyboard work for free); the arrows page through it on larger screens and
 * hide at either end. RTL: scrollLeft runs from 0 down to negative values.
 */
export function Slider({ label, children, itemClassName, className }: { label: string; children: ReactNode; itemClassName: string; className?: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    const start = pos < 8;
    const end = pos + el.clientWidth > el.scrollWidth - 8;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    // the observer reports once on its own after layout, so nothing forces a layout here
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: -dir * el.clientWidth * 0.85, behavior: smooth ? "smooth" : "auto" });
  };

  // the first cards set the shelf's height; later ones are laid out only when they come near
  return (
    <div className={cx("relative min-w-0", className)}>
      <ul ref={track} onScroll={measure} aria-label={label} className="no-scrollbar -m-1 flex snap-x snap-proximity scroll-px-1 gap-3 overflow-x-auto overscroll-x-contain p-1 md:gap-4">
        {Children.map(children, (c, i) => (
          <li className={cx("shrink-0 snap-start", i > 7 && "[contain-intrinsic-block-size:auto_0px] [content-visibility:auto]", itemClassName)}>{c}</li>
        ))}
      </ul>
      <Arrow side="start" hidden={edge.start} onClick={() => page(-1)} />
      <Arrow side="end" hidden={edge.end} onClick={() => page(1)} />
    </div>
  );
}

function Arrow({ side, hidden, onClick }: { side: "start" | "end"; hidden: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={hidden}
      aria-label={side === "start" ? "موارد قبلی" : "موارد بعدی"}
      className={cx(
        "slide-arrow absolute top-1/2 z-10 size-11 -translate-y-1/2 max-md:hidden",
        side === "start" ? "-start-3 xl:-start-5" : "-end-3 xl:-end-5",
        hidden && "pointer-events-none opacity-0",
      )}
    >
      <Icon icon={side === "start" ? ArrowRight01Icon : ArrowLeft01Icon} size={20} />
    </button>
  );
}
