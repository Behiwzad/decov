import { HugeiconsIcon } from "@hugeicons/react";
import { AiMagicIcon as HugeAiMagic, StarIcon as HugeStar } from "@hugeicons/core-free-icons";
import type { ComponentProps } from "react";
import { AiMark } from "./ai-mark";

type IconSvg = ComponentProps<typeof HugeiconsIcon>["icon"];

/** Decov's custom AI symbol stands in for the generic "AI magic" sparkle everywhere. */
export const AiMagicIcon: IconSvg = HugeAiMagic;

export function Icon({ icon, size = 20, className, strokeWidth = 1.6 }: { icon: IconSvg; size?: number; className?: string; strokeWidth?: number }) {
  if (icon === AiMagicIcon) return <AiMark size={size} className={className} />;
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} color="currentColor" className={className} aria-hidden />;
}

/** The rating star repeats dozens of times on a page: its shape is in the page once (StarShape, in the root layout) and each star refers to it. */
export function StarShape() {
  return (
    <svg className="absolute size-0" aria-hidden>
      <symbol id="star" viewBox="0 0 24 24">
        <HugeiconsIcon icon={HugeStar} size={24} strokeWidth={1.6} color="currentColor" fill="currentColor" />
      </symbol>
    </svg>
  );
}
export function Star({ size }: { size: number }) {
  return (
    <svg width={size} height={size} className="shrink-0 text-warning" aria-hidden>
      <use href="#star" />
    </svg>
  );
}

/** Arrows alone are drawn sharp: straight strokes, mitred corner, flat ends. These names win over the library's own below. */
const sharp = (d: string): IconSvg => [["path", { d, stroke: "currentColor", strokeLinecap: "square", strokeLinejoin: "miter", strokeWidth: "1.5", key: "0" }]];
export const ArrowLeft01Icon = sharp("M14.5 6L8.5 12L14.5 18");
export const ArrowRight01Icon = sharp("M9.5 6L15.5 12L9.5 18");
export const ArrowDown01Icon = sharp("M6 9.5L12 15.5L18 9.5");

export * from "@hugeicons/core-free-icons";
