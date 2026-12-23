"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Icon, PlusSignIcon } from "./icon";
import { cn } from "@/lib/utils";

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex flex-col gap-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={cn("rounded-2xl border bg-surface transition-colors", isOpen ? "border-line-strong shadow-sm" : "border-line")}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-base font-semibold md:px-6 md:py-5"
            >
              {it.q}
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full transition duration-300", isOpen ? "rotate-45 bg-primary-solid text-white" : "bg-surface-2 text-muted")}>
                <Icon icon={PlusSignIcon} size={16} />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm leading-8 text-muted md:px-6">{it.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
