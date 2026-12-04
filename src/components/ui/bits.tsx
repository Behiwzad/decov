import type { ReactNode } from "react";
import { cn, faDecimal } from "@/lib/utils";
import type { Store } from "@/lib/data";
import { Icon, StarIcon, CheckmarkBadge01Icon } from "./icon";
import { BlurText, Reveal } from "./motion";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "accent" | "success" | "inverse";
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-2 text-muted ring-line",
    primary: "bg-primary-soft text-primary ring-primary/15",
    accent: "bg-accent-soft text-accent ring-accent/15",
    success: "bg-success-soft text-success ring-success/15",
    inverse: "bg-fg text-bg ring-transparent",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ring-1 ring-inset", tones[tone], className)}>
      {children}
    </span>
  );
}

/** Section badge: hugs its content, live dot, gradient hairline border and a periodic light sweep. */
export function Eyebrow({ children, className, inverse }: { children: ReactNode; className?: string; inverse?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex w-fit shrink-0 items-center gap-2 self-start overflow-hidden whitespace-nowrap rounded-full py-1 pe-3.5 ps-1 text-xs font-semibold",
        inverse ? "border border-white/20 bg-white/10 text-white" : "eyebrow text-fg",
        className,
      )}
    >
      <span className={cn("relative grid size-6 place-items-center rounded-full", inverse ? "bg-white" : "bg-fg")}>
        <span className="absolute size-2 animate-ping rounded-full bg-accent/60" />
        <span className="relative size-2 rounded-full bg-accent" />
      </span>
      <span className="relative">{children}</span>
      <span aria-hidden className="eyebrow-shine pointer-events-none absolute inset-y-0 w-1/2" />
    </span>
  );
}

/**
 * Section title block. Spacing follows the 8px rhythm used site-wide:
 * badge → 20 → title → 16 → description, block → 48/64 → content.
 */
export function SectionHeading({
  eyebrow,
  title,
  desc,
  action,
  center,
  tone = "default",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  desc?: ReactNode;
  action?: ReactNode;
  center?: boolean;
  tone?: "default" | "inverse";
  className?: string;
}) {
  const inv = tone === "inverse";
  return (
    <div className={cn("mb-12 flex flex-col gap-6 md:mb-16", center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between", className)}>
      <div className={cn("flex max-w-2xl flex-col", center ? "w-full items-center" : "items-start")}>
        {eyebrow && (
          <Reveal y={10} className="mb-5 flex">
            <Eyebrow inverse={inv}>{eyebrow}</Eyebrow>
          </Reveal>
        )}
        <h2 className={cn("text-balance-fa text-[28px] font-bold leading-[1.4] tracking-tight md:text-[36px]", center && "w-full text-center", inv && "text-white")}>
          <BlurText>{title}</BlurText>
        </h2>
        {desc && (
          <Reveal delay={0.15} y={12} className="mt-4">
            <p className={cn("text-[15px] leading-8 md:text-base", inv ? "text-white/75" : "text-muted")}>{desc}</p>
          </Reveal>
        )}
      </div>
      {action && <Reveal delay={0.2}>{action}</Reveal>}
    </div>
  );
}

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs text-muted", className)}>
      <Icon icon={StarIcon} size={14} className="fill-warning text-warning" />
      <span className="font-semibold text-fg">{faDecimal(value)}</span>
      {count !== undefined && <span>({new Intl.NumberFormat("fa-IR").format(count)})</span>}
    </span>
  );
}

/**
 * Yekan Bakh's line box centres ~0.35em above the baseline, while Persian
 * letters sit low (dots and tails hang below it). These are the measured
 * offsets (em) that put each glyph's ink box at the optical centre.
 */
const GLYPH_SHIFT: Record<string, number> = { آ: -0.045, ب: 0.29, ت: 0.07, ر: 0.3, س: 0.3, م: 0.265, و: 0.265, پ: 0.365, پرو: 0.22, ویژه: 0.09 };
export const glyphShift = (t: string) => ({ transform: `translateY(${-(GLYPH_SHIFT[t] ?? 0.22)}em)` });

export function StoreAvatar({ store, size = 44, className }: { store: Pick<Store, "brand" | "monogram" | "name" | "slug">; size?: number; className?: string }) {
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-[30%] font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/.25),0_1px_2px_rgb(0_0_0/.15)]", className)}
      style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(145deg, ${store.brand}, color-mix(in oklab, ${store.brand} 70%, black))` }}
      aria-label={store.name}
    >
      <span className="leading-none" style={glyphShift(store.monogram)}>
        {store.monogram}
      </span>
    </span>
  );
}

export function Verified({ size = 16 }: { size?: number }) {
  return (
    <span title="فروشگاه تأییدشده" className="inline-flex text-primary">
      <Icon icon={CheckmarkBadge01Icon} size={size} strokeWidth={2} />
    </span>
  );
}

/**
 * Subscription badge shown next to a store's name. Paid AI plans get a
 * distinct, premium mark; the base plan shows nothing.
 */
export function PlanBadge({ plan, compact, className }: { plan: Store["plan"]; compact?: boolean; className?: string }) {
  if (plan === "starter") return null;
  const pro = plan === "pro";
  return (
    <span
      title={pro ? "فروشگاه پرو — امتحان در اتاق فعال" : "فروشگاه ویژه دکووی"}
      className={cn(
        "relative inline-flex shrink-0 items-center gap-1 overflow-hidden rounded-full font-bold leading-none text-white",
        compact ? "h-[18px] gap-[3px] ps-[5px] pe-1.5 text-[10px]" : "h-[22px] gap-1 ps-[7px] pe-2 text-[11px]",
        pro
          ? "bg-[linear-gradient(120deg,#1f5eff,#6a3cff)]"
          : "bg-[linear-gradient(120deg,#ffe39a,#f2b443_55%,#ffd36e)] text-[#4a2c00] shadow-[inset_0_1px_0_rgb(255_255_255/.7),inset_0_0_0_1px_rgb(160_100_0/.25)]",
        className,
      )}
    >
      <svg viewBox="0 0 16 16" className={compact ? "size-2.5" : "size-3"} fill="currentColor" aria-hidden>
        {pro ? (
          <path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" />
        ) : (
          <path d="M2 5.2 5.2 7.6 8 3l2.8 4.6L14 5.2 12.8 12H3.2Z" />
        )}
      </svg>
      {/* the ink box sits low in Yekan Bakh: lift it to the optical centre, keeping the line box tight */}
      <span className="block h-[1em] leading-[1em]" style={glyphShift(pro ? "پرو" : "ویژه")}>
        {pro ? "پرو" : "ویژه"}
      </span>
      <span aria-hidden className="eyebrow-shine pointer-events-none absolute inset-y-0 w-1/2 !bg-[linear-gradient(100deg,transparent,rgb(255_255_255/.35),transparent)]" />
    </span>
  );
}
