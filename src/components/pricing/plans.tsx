"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { plans } from "@/lib/data";
import { cn, fa } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Icon, Tick02Icon, Cancel01Icon, SparklesIcon } from "@/components/ui/icon";

export function Plans() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="relative flex rounded-2xl border border-line bg-surface p-1 shadow-xs">
        {[
          { v: false, l: "ماهانه" },
          { v: true, l: "سالانه" },
        ].map((o) => (
          <button
            key={o.l}
            type="button"
            onClick={() => setYearly(o.v)}
            className={cn("relative z-10 flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-medium transition-colors", yearly === o.v ? "text-bg" : "text-muted hover:text-fg")}
          >
            {yearly === o.v && <motion.span layoutId="billing" className="absolute inset-0 -z-10 rounded-xl bg-fg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            {o.l}
            {o.v && <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", yearly ? "bg-accent text-white" : "bg-accent-soft text-accent")}>۲ ماه رایگان</span>}
          </button>
        ))}
      </div>

      <div className="grid w-full gap-5 lg:grid-cols-3">
        {plans.map((p) => {
          const price = p.monthly === null ? null : yearly ? Math.round((p.monthly * 10) / 12) : p.monthly;
          return (
            <div
              key={p.id}
              className={cn(
                "relative flex flex-col gap-7 rounded-[28px] border p-7 transition-shadow",
                p.highlight ? "border-transparent bg-fg text-bg shadow-lg" : "border-line bg-surface shadow-xs hover:shadow-md",
              )}
            >
              {p.highlight && (
                <>
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
                    <div className="absolute -top-24 end-0 size-64 rounded-full bg-primary/40 blur-[80px]" />
                    <div className="absolute -bottom-24 start-0 size-56 rounded-full bg-accent/30 blur-[80px]" />
                  </div>
                  <span className="absolute -top-3 start-7 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-white shadow-md">
                    <Icon icon={SparklesIcon} size={13} />
                    پیشنهاد ما
                  </span>
                </>
              )}
              <div className="relative flex flex-col gap-1.5">
                <h3 className="text-lg font-bold">{p.name}</h3>
                <p className={cn("text-sm", p.highlight ? "text-bg/60" : "text-muted")}>{p.tagline}</p>
              </div>
              <div className="relative flex h-14 items-end gap-2">
                {price === null ? (
                  <span className="text-3xl font-extrabold">تماس بگیرید</span>
                ) : (
                  <>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={price}
                        initial={{ y: 16, opacity: 0, filter: "blur(4px)" }}
                        animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                        exit={{ y: -16, opacity: 0, filter: "blur(4px)" }}
                        transition={{ duration: 0.35 }}
                        className="text-4xl font-extrabold tracking-tight"
                      >
                        {fa(price)}
                      </motion.span>
                    </AnimatePresence>
                    <span className={cn("pb-1.5 text-sm", p.highlight ? "text-bg/60" : "text-muted")}>تومان / ماه</span>
                  </>
                )}
              </div>
              <ButtonLink href={`/join?plan=${p.id}`} variant={p.highlight ? "primary" : "outline"} size="lg" className="relative w-full">
                {p.cta}
              </ButtonLink>
              <ul className="relative flex flex-col gap-3.5">
                {p.features.map((f) => (
                  <li key={f.text} className={cn("flex items-start gap-3 text-sm leading-6", !f.included && "opacity-45")}>
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                        f.included ? (p.highlight ? "bg-primary text-white" : "bg-primary-soft text-primary") : "bg-surface-2 text-subtle",
                      )}
                    >
                      <Icon icon={f.included ? Tick02Icon : Cancel01Icon} size={12} strokeWidth={2.4} />
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
