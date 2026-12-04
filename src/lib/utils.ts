import { twMerge } from "tailwind-merge";

/** Joins class names; later Tailwind utilities override earlier conflicting ones. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return twMerge(classes.filter(Boolean).join(" "));
}

const faNumber = new Intl.NumberFormat("fa-IR");

/** 1234567 -> ۱٬۲۳۴٬۵۶۷ */
export const fa = (n: number) => faNumber.format(n);

export const toman = (n: number) => `${fa(n)} تومان`;

/** 4.8 -> ۴٫۸ */
export const faDecimal = (n: number, digits = 1) =>
  new Intl.NumberFormat("fa-IR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/** compact: 4200 -> ۴٫۲ هزار */
export function faCompact(n: number) {
  if (n >= 1_000_000) return `${faDecimal(n / 1_000_000)} میلیون`;
  if (n >= 1000) return `${faDecimal(n / 1000)} هزار`;
  return fa(n);
}
