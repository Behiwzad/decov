"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Renders children except on the given routes (e.g. no footer in the full-screen visualizer). */
export function HideOn({ paths, children }: { paths: string[]; children: ReactNode }) {
  const path = usePathname();
  return paths.some((p) => path === p || path.startsWith(`${p}/`)) ? null : children;
}
