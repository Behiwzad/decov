"use client";

import { Icon, Moon02Icon, Sun03Icon } from "@/components/ui/icon";

const KEY = "decov-theme";
const BAR = { dark: "#100e24", light: "#f4f3fd" };

/** Runs while the page is still being read, so a saved light theme never shows a dark frame first. */
const early = `try{if(localStorage.getItem("${KEY}")==="light"){document.documentElement.dataset.theme="light";document.querySelector('meta[name="theme-color"]')?.setAttribute("content","${BAR.light}")}}catch{}`;

export function ThemeScript() {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: early }} />;
}

/** The theme lives on <html>, not in React: CSS picks the icon, so nothing here renders again. */
export function ThemeButton({ className }: { className?: string }) {
  const flip = () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[next]);
    try {
      localStorage.setItem(KEY, next);
    } catch {}
  };
  return (
    <button type="button" onClick={flip} aria-label="تغییر تم روشن و تیره" title="تم روشن / تیره" className={className}>
      <span className="light:hidden">
        <Icon icon={Sun03Icon} />
      </span>
      <span className="hidden light:block">
        <Icon icon={Moon02Icon} />
      </span>
    </button>
  );
}
