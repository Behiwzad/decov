"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useToasts } from "@/lib/cart";

const ToastList = dynamic(() => import("./toast-list").then((m) => m.ToastList), { ssr: false });

export function Toaster() {
  const any = useToasts().length > 0;
  const [used, setUsed] = useState(false);
  if (any && !used) setUsed(true); // stays mounted afterwards, so the last toast can animate out
  return used ? <ToastList /> : null;
}
