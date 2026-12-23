import Link from "next/link";
import { cn } from "@/lib/utils";

/** Decov's original mark (a D holding a roof), traced 1:1 from the old design file. */
const MARK =
  "M32.53 6L14.57 6L14.57 26.47L2.56 35.51L14.39 35.51L14.57 35.38L14.63 35.34L24.7 28.03L29.44 24.59L29.71 24.39L29.95 24.59L43.23 35.54L44.51 36.59C44.3 36.96 44.06 37.31 43.81 37.65C41.4 40.95 37.44 42.91 32.53 42.91L24.7 42.91L24.7 32.6L29.58 26.31L24.7 29.85L14.87 36.99L14.56 36.99L14.56 52L34.26 52C42 51.56 48.33 48.17 52.32 43.03C52.97 42.19 53.5 41.4 53.97 40.58C54.95 38.89 55.71 37.07 56.22 35.13L50.24 30.49L46.34 27.46L46.27 27.4L40.22 22.7L39.7 22.29L30.07 14.79L29.6 15.14L24.7 18.83L24.7 15.14L26.93 15.14L29.92 12.82L32.96 15.15C39.69 15.31 44.57 19.3 45.99 25.29L45.99 25.32L48.85 27.53L56.58 33.52C56.86 32.07 57 30.57 57 29.03L57 28.89C57 15.93 47 6 32.53 6Z";

export function LogoMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="1.5 1 56.5 56" className={cn("fill-brand-500", className)} aria-hidden>
      <path d={MARK} />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex shrink-0 items-center gap-2", className)} aria-label="دکووی — صفحه اصلی">
      <LogoMark size={36} />
      <span className="text-lg font-bold text-fg max-[22rem]:hidden">دکووی</span>
    </Link>
  );
}
