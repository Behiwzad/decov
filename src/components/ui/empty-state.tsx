"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Kind = "search" | "404" | "store" | "room" | "cart";

/**
 * Empty / error states share one illustration language with the product:
 * an isometric room corner with the wall (blue) and floor (orange) masks the
 * segmentation model draws — plus a small object that tells the story.
 */
export function EmptyState({ kind = "search", title, desc, children, className }: { kind?: Kind; title: ReactNode; desc?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex flex-col items-center px-6 py-16 text-center", className)}
    >
      <Illustration kind={kind} />
      <h3 className="mt-8 text-lg font-bold">{title}</h3>
      {desc && <p className="mt-2 max-w-sm text-sm leading-7 text-muted">{desc}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </motion.div>
  );
}

function Illustration({ kind }: { kind: Kind }) {
  return (
    <div className="relative">
      <svg viewBox="0 -20 240 200" className="h-[160px] w-[192px] md:h-[180px] md:w-[216px]" fill="none" aria-hidden>
        {/* floor */}
        <path d="M120 170 20 118l100-52 100 52Z" fill="color-mix(in oklab, var(--accent) 14%, var(--surface))" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 4" />
        {/* walls */}
        <path d="M20 118V40l100-52v78Z" fill="color-mix(in oklab, var(--primary) 10%, var(--surface))" stroke="var(--primary)" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M120 66V-12l100 52v78Z" fill="color-mix(in oklab, var(--primary) 16%, var(--surface))" stroke="var(--primary)" strokeWidth="1.5" strokeDasharray="4 4" />
        {/* scan line */}
        <motion.path
          d="M20 80 120 28l100 52"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: [-30, 70, -30], opacity: [0, 0.9, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <Prop kind={kind} />
      </svg>
      <span className="absolute -start-2 top-6 rounded-lg bg-primary-solid px-2 py-0.5 text-2xs font-bold text-white">دیوار</span>
      <span className="absolute -end-1 bottom-6 rounded-lg bg-accent-solid px-2 py-0.5 text-2xs font-bold text-white">کف</span>
    </div>
  );
}

function Prop({ kind }: { kind: Kind }) {
  const float = { animate: { y: [0, -6, 0] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const } };
  switch (kind) {
    case "404":
      return (
        <motion.g {...float}>
          <rect x="88" y="82" width="64" height="40" rx="10" fill="var(--fg)" />
          <text x="120" y="109" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--bg)" fontFamily="inherit">
            ۴۰۴
          </text>
        </motion.g>
      );
    case "store":
      return (
        <motion.g {...float}>
          <path d="M92 96h56l-4-14H96Z" fill="var(--accent)" />
          <rect x="94" y="96" width="52" height="30" rx="4" fill="var(--surface)" stroke="var(--fg)" strokeWidth="2" />
          <rect x="112" y="108" width="16" height="18" rx="2" fill="var(--fg)" />
        </motion.g>
      );
    case "cart":
      return (
        <motion.g {...float}>
          <path d="M94 88h8l7 30h30l6-22h-40" stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="112" cy="126" r="4" fill="var(--fg)" />
          <circle cx="136" cy="126" r="4" fill="var(--fg)" />
        </motion.g>
      );
    case "room":
      return (
        <motion.g {...float}>
          <rect x="96" y="86" width="48" height="36" rx="8" fill="var(--surface)" stroke="var(--fg)" strokeWidth="2" />
          <path d="m100 116 12-12 10 10 6-6 12 8" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="130" cy="97" r="4" fill="var(--accent)" />
        </motion.g>
      );
    default:
      return (
        <motion.g {...float}>
          <circle cx="116" cy="100" r="18" fill="var(--surface)" stroke="var(--fg)" strokeWidth="3" />
          <path d="m129 113 13 13" stroke="var(--fg)" strokeWidth="5" strokeLinecap="round" />
          <path d="M110 96a8 8 0 0 1 12 0" stroke="var(--subtle)" strokeWidth="2.5" strokeLinecap="round" />
        </motion.g>
      );
  }
}
