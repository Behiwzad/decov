import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "accent" | "inverse" | "light";
type Size = "xs" | "sm" | "md" | "lg" | "xl" | "icon" | "icon-sm";

/** Heights and paddings follow the site-wide control scale; ::after keeps a 44px touch target. */
const base =
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-[filter,background,color,box-shadow,transform,translate,scale,border-color] duration-200 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 select-none after:absolute after:start-1/2 after:top-1/2 after:h-11 after:w-full after:-translate-y-1/2 after:translate-x-1/2";

const variants: Record<Variant, string> = {
  primary: "action text-primary-fg",
  accent: "bg-accent-solid text-white hover:brightness-110",
  secondary: "action-quiet text-fg",
  outline: "border border-line-strong text-fg hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2 hover:text-fg",
  inverse: "action-quiet text-fg",
  light: "bg-linear-to-b from-white to-violet-100 text-violet-900 shadow-sm ring-1 ring-white hover:brightness-105",
};

const sizes: Record<Size, string> = {
  xs: "h-7 px-2 text-xs",
  sm: "h-8 px-2.5 text-sm",
  md: "h-9 px-3 text-sm",
  lg: "h-10 px-3.5 text-sm",
  xl: "h-12 rounded-xl px-4 text-base",
  icon: "size-10",
  "icon-sm": "size-8 rounded-lg",
};

export function buttonClass(variant: Variant = "primary", size: Size = "lg", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
