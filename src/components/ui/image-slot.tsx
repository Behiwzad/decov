"use client";

import Image from "next/image";
import { useState } from "react";
import { cx } from "@/lib/cx";
import { asset } from "@/lib/asset";

/**
 * Image by slot id: /public/images/<id>.webp. It is visible from the first HTML
 * (no wait for hydration); if the file is missing, a tidy placeholder shows instead.
 */
export function ImageSlot({
  id,
  alt,
  className,
  label = true,
  children,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  id: string;
  alt: string;
  className?: string;
  label?: boolean;
  children?: React.ReactNode;
  priority?: boolean;
  /** rendered width hint, so next/image serves a right-sized file */
  sizes?: string;
}) {
  const [missing, setMissing] = useState(false);

  return (
    <div className={cx(!/\babsolute\b/.test(className ?? "") && "relative", "isolate overflow-hidden bg-linear-to-br from-surface-2 to-surface-3", className)}>
      {missing && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="absolute inset-0 bg-grid opacity-70" />
          {label && (
            <div className="relative flex flex-col items-center gap-2 px-3 text-center">
              <svg viewBox="0 0 24 24" className="size-7 text-subtle" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <circle cx="9" cy="10" r="1.8" />
                <path d="m4 18 5-5 3.5 3.5L16 13l4 4" strokeLinejoin="round" />
              </svg>
              <span dir="ltr" className="rounded-md bg-surface/80 px-2 py-0.5 font-mono text-2xs text-subtle ring-1 ring-line">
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
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        ref={(img) => {
          // the image may finish before hydration, when onError has no listener yet
          if (img?.complete && !img.naturalWidth) setMissing(true);
        }}
        onError={() => setMissing(true)}
        className={cx("object-cover", missing && "invisible")}
      />
      {children}
    </div>
  );
}
