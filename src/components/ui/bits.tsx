import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { cn, faDecimal } from "@/lib/utils";
import type { Store } from "@/lib/data";
import { Icon, Star, CheckmarkBadge01Icon } from "./icon";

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
    inverse: "bg-primary-solid text-white ring-transparent",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium leading-none ring-1 ring-inset", tones[tone], className)}>
      {children}
    </span>
  );
}

/** Section badge: a small glass pill with one yellow dot. */
export function Eyebrow({ children, className, inverse }: { children: ReactNode; className?: string; inverse?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex w-fit shrink-0 items-center h-8 gap-2 self-start whitespace-nowrap rounded-full px-3.5 text-xs font-semibold",
        inverse ? "border border-white/20 bg-white/10 text-white" : "glass text-fg",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-warning" />
      {children}
    </span>
  );
}

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs text-muted", className)}>
      <Star size={14} />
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

const avatar =
  "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-[30%] font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/.25),0_1px_2px_rgb(0_0_0/.15)]";

export function StoreAvatar({ store, size = 44, className }: { store: Pick<Store, "brand" | "monogram" | "name" | "slug">; size?: number; className?: string }) {
  return (
    <span
      className={className ? cn(avatar, className) : avatar}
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
        "relative inline-flex shrink-0 items-center gap-1 overflow-hidden rounded-full font-bold leading-none",
        compact ? "h-[18px] gap-[3px] ps-[5px] pe-1.5 text-2xs" : "h-[22px] gap-1 ps-[7px] pe-2 text-xs",
        pro
          ? "border border-line-strong bg-white/8 text-fg"
          : "bg-[linear-gradient(120deg,var(--color-warning-200),var(--color-warning-400))] text-warning-950",
        className,
      )}
    >
      <svg viewBox="0 0 16 16" className={cx(compact ? "size-2.5" : "size-3", pro && "text-warning")} fill="currentColor" aria-hidden>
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
    </span>
  );
}
