import Link from "next/link";
import { cn } from "@/lib/utils";

// iOS-style squircle (continuous corners) in a 32 box
const SQUIRCLE = "M16 0C27.6 0 32 4.4 32 16S27.6 32 16 32 0 27.6 0 16 4.4 0 16 0Z";

/**
 * Mark: an isometric room corner (two walls + a floor — the surfaces Decov
 * understands) on a deep-blue squircle lit from the top-right edge.
 */
export function LogoMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="dv-logo-bg" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b6dff" />
          <stop offset=".55" stopColor="#1438b8" />
          <stop offset="1" stopColor="#07134a" />
        </linearGradient>
        <linearGradient id="dv-logo-rim" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".75" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor="#fff" stopOpacity=".05" />
        </linearGradient>
        <radialGradient id="dv-logo-glow" cx="1" cy="0" r="1">
          <stop offset="0" stopColor="#9db7ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#9db7ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={SQUIRCLE} fill="url(#dv-logo-bg)" />
      <path d={SQUIRCLE} fill="url(#dv-logo-glow)" />
      <path d={SQUIRCLE} fill="none" stroke="url(#dv-logo-rim)" strokeWidth="1.2" transform="translate(.6 .6) scale(.9625)" />
      <path d="M16 7.5 16 17 8.5 21.3 8.5 11.8Z" fill="#fff" opacity=".96" />
      <path d="M16 7.5 23.5 11.8 23.5 21.3 16 17Z" fill="#fff" opacity=".58" />
      <path d="M16 17 23.5 21.3 16 25.6 8.5 21.3Z" fill="#ff7a2e" />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("group flex shrink-0 items-center gap-2.5", className)} aria-label="دکووی — صفحه اصلی">
      <LogoMark className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-rotate-6 group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-extrabold tracking-tight">دکووی</span>
        <span className="mt-1.5 whitespace-nowrap text-[10px] font-medium text-subtle">بازار هوشمند دیوار و کف</span>
      </span>
    </Link>
  );
}
