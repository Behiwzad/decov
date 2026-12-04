"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

/**
 * Image placeholder that becomes a real image automatically.
 * Drop a file at /public/images/<id>.webp (see image-prompts.txt) and it
 * fades in; until then a tidy placeholder with the slot id is shown.
 */
export function ImageSlot({
  id,
  alt,
  className,
  label = true,
  tone = "neutral",
  children,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  id: string;
  alt: string;
  className?: string;
  label?: boolean;
  tone?: "neutral" | "warm" | "cool" | "dark";
  children?: React.ReactNode;
  priority?: boolean;
  /** rendered width hint, so next/image serves a right-sized file */
  sizes?: string;
}) {
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  const tones = {
    neutral: "from-surface-2 to-surface-3",
    warm: "from-[#f3e9de] to-[#e7d6c3] dark:from-[#2a221b] dark:to-[#1d1814]",
    cool: "from-[#e8eef7] to-[#d7e0ee] dark:from-[#18202c] dark:to-[#121821]",
    dark: "from-[#1b1d22] to-[#0f1013]",
  } as const;

  return (
    <div className={cn("relative isolate overflow-hidden bg-gradient-to-br", tones[tone], className)}>
      {state !== "ok" && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="absolute inset-0 bg-grid opacity-70" />
          {label && (
            <div className="relative flex flex-col items-center gap-2 px-3 text-center">
              <svg viewBox="0 0 24 24" className="size-7 text-subtle" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <circle cx="9" cy="10" r="1.8" />
                <path d="m4 18 5-5 3.5 3.5L16 13l4 4" strokeLinejoin="round" />
              </svg>
              <span dir="ltr" className="rounded-md bg-surface/80 px-2 py-0.5 font-mono text-[10px] tracking-tight text-subtle ring-1 ring-line">
                {id}
              </span>
            </div>
          )}
        </div>
      )}
      <Image
        src={asset(`/images/${id}.webp`)}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        ref={(img) => {
          // the image may finish before hydration, when onLoad has no listener yet
          if (img?.complete) {
            if (img.naturalWidth) setState("ok");
            else setState("missing");
          }
        }}
        onLoad={() => setState("ok")}
        onError={() => setState("missing")}
        className={cn("object-cover transition-opacity duration-300", state === "ok" ? "opacity-100" : "opacity-0")}
      />
      {children}
    </div>
  );
}
