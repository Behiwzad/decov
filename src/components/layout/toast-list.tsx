"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useToasts } from "@/lib/cart";
import { Icon, CheckmarkCircle02Icon } from "@/components/ui/icon";

/** Loaded with the first toast, so pages do not carry the motion library just for this. */
export function ToastList() {
  const toasts = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-(--z-toast) flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex min-w-72 items-center gap-3 popover rounded-2xl px-4 py-3 text-fg"
          >
            <Icon icon={CheckmarkCircle02Icon} className="text-success" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold">{t.title}</span>
              {t.desc && <span className="truncate text-xs text-muted">{t.desc}</span>}
            </div>
            {t.href && (
              <Link href={t.href} className="shrink-0 rounded-lg action-quiet px-3 py-1.5 text-xs font-semibold text-primary">
                {t.action}
              </Link>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
