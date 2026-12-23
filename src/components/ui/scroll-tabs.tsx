"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { Icon, ArrowLeft01Icon, ArrowRight01Icon } from "./icon";

const FADE = "transparent 1.75rem, black 4rem";

/**
 * One row of filter tabs. When they do not fit, the row fades at the side that has more and shows an arrow there.
 * The picked tab moves to the middle, so its neighbours are in reach. RTL: scrollLeft runs from 0 to negative.
 * `wheel` lets the mouse wheel move the row; only for panels that do not sit on a scrolling page.
 */
export function ScrollTabs<T extends string>({ label, tabs, value, onChange, small, wheel, className }: { label: string; tabs: { id: T; name: string }[]; value: T; onChange: (id: T) => void; small?: boolean; wheel?: boolean; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    const start = pos > 4;
    const end = pos + el.clientWidth < el.scrollWidth - 4;
    setMore((m) => (m.start === start && m.end === end ? m : { start, end }));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const c of el.children) ro.observe(c);
    return () => ro.disconnect();
  }, [measure, tabs.length]);

  useEffect(() => {
    const el = track.current;
    if (!el || !wheel) return;
    const turn = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      el.scrollLeft -= e.deltaY;
    };
    el.addEventListener("wheel", turn, { passive: false });
    return () => el.removeEventListener("wheel", turn);
  }, [wheel]);

  const move = (left: number) => track.current?.scrollBy({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const page = (dir: 1 | -1) => move(-dir * track.current!.clientWidth * 0.6);
  const mask = `linear-gradient(to left, ${more.start ? FADE : "black, black"}, ${more.end ? "black calc(100% - 4rem), transparent calc(100% - 1.75rem)" : "black"})`;

  return (
    <div className={cx("relative min-w-0", className)}>
      <div ref={track} role="group" aria-label={label} onScroll={measure} className="no-scrollbar flex gap-1.5 overflow-x-auto overscroll-x-contain" style={more.start || more.end ? { maskImage: mask } : undefined}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === value}
            onClick={(e) => {
              onChange(t.id);
              const box = track.current!.getBoundingClientRect();
              const tab = e.currentTarget.getBoundingClientRect();
              move(tab.left + tab.width / 2 - box.left - box.width / 2);
            }}
            className={cx(
              "shrink-0 whitespace-nowrap rounded-lg border transition-colors -outline-offset-2",
              small ? "h-8 px-3 text-xs" : "h-9 px-4 text-sm",
              t.id === value ? "border-transparent bg-primary-solid font-medium text-white" : "border-line bg-surface-2 text-muted hover:border-line-strong hover:text-fg",
            )}
          >
            {t.name}
          </button>
        ))}
      </div>
      {more.start && <Arrow side="start" onClick={() => page(-1)} />}
      {more.end && <Arrow side="end" onClick={() => page(1)} />}
    </div>
  );
}

function Arrow({ side, onClick }: { side: "start" | "end"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "start" ? "تب‌های قبلی" : "تب‌های بعدی"}
      className={cx("absolute top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg border border-line-strong bg-surface text-fg transition-colors hover:bg-surface-3 after:absolute after:-inset-2", side === "start" ? "start-0" : "end-0")}
    >
      <Icon icon={side === "start" ? ArrowRight01Icon : ArrowLeft01Icon} size={16} />
    </button>
  );
}
