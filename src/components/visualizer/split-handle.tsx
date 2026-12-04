"use client";

import { useRef } from "react";

/**
 * Draggable before/after divider. Place inside the (relative) image box.
 * `value` is the divider position in % from the left; the result shows on the
 * left of it and the original photo on the right (RTL reading: before → after).
 */
export function SplitHandle({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const move = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    onChange(Math.min(98, Math.max(2, ((x - r.left) / r.width) * 100)));
  };
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/.12)]" style={{ left: `${value}%` }}>
        <button
          type="button"
          aria-label="جابه‌جایی خط مقایسه"
          className="pointer-events-auto absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-full bg-white text-neutral-900 ring-4 ring-white/40"
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e.clientX)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") onChange(Math.max(2, value - 4));
            if (e.key === "ArrowRight") onChange(Math.min(98, value + 4));
          }}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-white">بعد</span>
      <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">قبل</span>
    </div>
  );
}

/** clip-path for the "after" layer at a divider position. */
export const afterClip = (split: number | null | undefined) => (split == null ? undefined : `inset(0 ${100 - split}% 0 0)`);
