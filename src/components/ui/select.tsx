"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useScrollLock } from "@/lib/scroll-lock";
import { cn } from "@/lib/utils";
import { Icon, Tick02Icon } from "./icon";

export type Option<T extends string> = { value: T; label: ReactNode; hint?: ReactNode; icon?: ReactNode };

/**
 * Custom dropdown — replaces native <select> everywhere so the menu matches
 * the design system. Keyboard: ↑/↓ to move, Enter to pick, Esc to close.
 * The menu opens in the browser's top layer, so no panel around it can cut it off.
 */
export function Select<T extends string>({
  value,
  onChange,
  options,
  icon,
  size = "md",
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Option<T>[];
  icon?: ReactNode;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const id = useId();
  useScrollLock(open);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    setHi(Math.max(0, options.findIndex((o) => o.value === value)));
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open, options, value]);

  useLayoutEffect(() => {
    const el = menu.current;
    if (!open || !el || !root.current) return;
    const EDGE = 8;
    const box = root.current.getBoundingClientRect();
    const page = document.documentElement.clientWidth;
    const width = Math.min(Math.max(box.width, 224), page - 2 * EDGE);
    // a wider menu keeps the field's outer edge and grows toward the middle of the page
    const side = box.left + box.width / 2 < page / 2 ? box.left : box.right - width;
    const left = Math.min(Math.max(side, EDGE), page - width - EDGE);
    const below = innerHeight - box.bottom - 2 * EDGE;
    const above = box.top - 2 * EDGE;
    const up = below < 200 && above > below;
    Object.assign(el.style, {
      width: `${width}px`,
      left: `${left}px`,
      top: up ? "auto" : `${box.bottom + EDGE}px`,
      bottom: up ? `${innerHeight - box.top + EDGE}px` : "auto",
      maxHeight: `${Math.min(up ? above : below, 320)}px`,
    });
    el.showPopover();
    const close = () => setOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [open]);

  const pick = (v: T) => {
    onChange(v);
    setOpen(false);
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) return setOpen(true);
            setHi((h) => (h + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
          } else if (e.key === "Enter" && open) {
            e.preventDefault();
            pick(options[hi].value);
          }
        }}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-2xl border bg-surface text-start text-sm transition-[border-color,box-shadow]",
          size === "md" ? "h-12 ps-4 pe-3" : "h-10 rounded-xl ps-3 pe-2.5 text-sm",
          open ? "border-primary ring-4 ring-primary/10" : "border-line-strong hover:border-primary/60",
        )}
      >
        {icon && <span className="shrink-0 text-subtle">{icon}</span>}
        {current.icon}
        <span className="min-w-0 flex-1 truncate font-medium">{current.label}</span>
        <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted transition-transform duration-300", open && "rotate-180")}>
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden>
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={menu}
            id={id}
            role="listbox"
            aria-label={label}
            popover="manual"
            initial={{ opacity: 0, y: -6, scale: 0.98, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="scroll-thin fixed inset-auto m-0 flex origin-top flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-2xl popover p-1.5 text-fg"
          >
            {options.map((o, i) => {
              const on = o.value === value;
              return (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={on}
                  onPointerEnter={() => setHi(i)}
                  onClick={() => pick(o.value)}
                  className={cn("flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors", i === hi && "bg-surface-2", on ? "font-semibold text-fg" : "text-muted")}
                >
                  {o.icon}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{o.label}</span>
                    {o.hint && <span className="truncate text-xs font-normal text-subtle">{o.hint}</span>}
                  </span>
                  {on && <Icon icon={Tick02Icon} size={15} strokeWidth={2.4} className="shrink-0 text-primary" />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
