"use client";

import { animate, motion, useInView, useMotionValue, useTransform, type HTMLMotionProps } from "motion/react";
import { Children, isValidElement, useEffect, useRef, type ReactNode } from "react";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Fade + rise when scrolled into view. */
export function Reveal({
  delay = 0,
  y = 28,
  className,
  children,
  ...rest
}: { delay?: number; y?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(14px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Stagger container + item for grids. */
export function Stagger({ className, children, gap = 0.06 }: { className?: string; children: React.ReactNode; gap?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24, filter: "blur(12px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease } },
      }}
    >
      {children}
    </motion.div>
  );
}

const fmt = new Intl.NumberFormat("fa-IR");

/** Counts up to `to` when visible; renders Persian digits. */
export function Counter({ to, suffix = "", className }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => fmt.format(Math.round(v)) + suffix);

  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, to, { duration: 1.6, ease });
    return () => c.stop();
  }, [inView, mv, to]);

  return (
    <motion.span ref={ref} className={className}>
      {text}
    </motion.span>
  );
}

/**
 * Word-by-word blur-in for headings. Plain text is split into words; inline
 * elements (a highlighted <span>, a <br/>) animate as single units.
 */
export function BlurText({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const units: ReactNode[] = [];
  Children.toArray(children).forEach((c) => {
    if (typeof c === "string" || typeof c === "number") {
      String(c)
        .split(/(\s+)/)
        .forEach((w) => units.push(w));
    } else units.push(c);
  });

  return (
    <motion.span
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
    >
      {units.map((u, k) => {
        if (typeof u === "string" && /^\s+$/.test(u)) return u;
        if (isValidElement(u) && u.type === "br") return <br key={k} />;
        return (
          <motion.span
            key={k}
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: "0.35em", filter: "blur(10px)" },
              show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease } },
            }}
          >
            {u}
          </motion.span>
        );
      })}
    </motion.span>
  );
}
