"use client";

import { motion } from "motion/react";
import type { Product } from "@/lib/data";
import { cn } from "@/lib/utils";
import { CardBody, cardShell } from "./product-card";

/** Product card for lists that filter and reorder. `layoutDependency` limits the glide to changes of that value. */
export function MotionProductCard({ product, layoutDependency }: { product: Product; layoutDependency?: unknown }) {
  return (
    <motion.article layout layoutDependency={layoutDependency} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className={cn(cardShell, "lazy-paint")}>
      <CardBody product={product} />
    </motion.article>
  );
}
