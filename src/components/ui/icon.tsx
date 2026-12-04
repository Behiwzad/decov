import { HugeiconsIcon } from "@hugeicons/react";
import { AiMagicIcon as HugeAiMagic } from "@hugeicons/core-free-icons";
import type { ComponentProps } from "react";
import { AiMark } from "./ai-mark";

type IconSvg = ComponentProps<typeof HugeiconsIcon>["icon"];

/** Decov's custom AI symbol stands in for the generic "AI magic" sparkle everywhere. */
export const AiMagicIcon: IconSvg = HugeAiMagic;

export function Icon({ icon, size = 20, className, strokeWidth = 1.6 }: { icon: IconSvg; size?: number; className?: string; strokeWidth?: number }) {
  if (icon === AiMagicIcon) return <AiMark size={size} className={className} />;
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} color="currentColor" className={className} aria-hidden />;
}

export * from "@hugeicons/core-free-icons";
