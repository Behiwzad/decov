import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Eyebrow } from "./bits";
import { Reveal } from "./motion";

/**
 * Section title block. Spacing follows the 8px rhythm used site-wide:
 * badge → 12 → title → 8 → description, block → 32/40 → content.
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
    <div className={cn("mb-8 flex flex-col gap-5 md:mb-10", center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between", className)}>
      <div className={cn("flex max-w-2xl flex-col", center ? "w-full items-center" : "items-start")}>
        {eyebrow && (
          <Reveal y={10} className="mb-3 flex">
            <Eyebrow inverse={inv}>{eyebrow}</Eyebrow>
          </Reveal>
        )}
        <h2 className={cn("text-balance-fa text-2xl font-bold leading-[1.4] md:text-3xl", center && "w-full text-center")}>
          {title}
        </h2>
        {desc && (
          <Reveal delay={0.15} y={12} className="mt-2">
            <p className={cn("text-base leading-8 md:text-base", inv ? "text-white/75" : "text-muted")}>{desc}</p>
          </Reveal>
        )}
      </div>
      {action && <Reveal delay={0.2}>{action}</Reveal>}
    </div>
  );
}
