import { useEffect } from "react";

let locks = 0;

/** Holds the page still while a menu or sheet is open. Counted, so one closing does not release another. The page keeps its width through `scrollbar-gutter`. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    if (++locks === 1) root.style.overflow = "hidden";
    return () => {
      if (--locks === 0) root.style.overflow = "";
    };
  }, [active]);
}
