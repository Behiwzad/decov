"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { Icon, Menu01Icon, Cancel01Icon, ShoppingBag01Icon, Search01Icon, AiMagicIcon, FavouriteIcon } from "@/components/ui/icon";
import { useCartCount } from "@/lib/cart";
import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "خانه" },
  { href: "/products", label: "محصولات" },
  { href: "/stores", label: "فروشگاه‌ها" },
  { href: "/visualizer", label: "اتاق هوشمند", badge: true },
  { href: "/pricing", label: "ویژه فروشگاه‌ها" },
];

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const count = useCartCount();
  const favs = useFavorites().length;

  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 8));
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const current = nav.find((n) => isActive(n.href))?.href;

  return (
    <header className={cn("sticky top-0 z-50 transition-[background,border-color,box-shadow] duration-300", scrolled ? "header-glass border-b border-line/70" : "border-b border-transparent")}>
      {/* 3 columns with equal sides, so the nav sits at the true centre of the page */}
      <div className="container-x grid h-16 grid-cols-[1fr_auto] items-center gap-6 md:h-[72px] lg:grid-cols-[1fr_auto_1fr]">
        <Logo className="justify-self-start" />

        <nav className="hidden items-center justify-center lg:flex" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-0.5 rounded-full bg-fg/[0.045] p-1 ring-1 ring-inset ring-fg/[0.07]">
            {nav.map((n) => {
              const pill = (hovered ?? current) === n.href;
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onPointerEnter={() => setHovered(n.href)}
                    className={cn("relative flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium transition-colors duration-200", isActive(n.href) ? "font-semibold text-fg" : "text-fg/75 hover:text-fg")}
                  >
                    {pill && (
                      <motion.span
                        layoutId="nav-pill"
                        className={cn("absolute inset-0 -z-10 rounded-full", isActive(n.href) || !hovered ? "bg-surface shadow-[0_1px_2px_rgb(15_23_42/0.08),0_0_0_1px_rgb(15_23_42/0.05)] dark:bg-white/10 dark:shadow-none" : "bg-fg/[0.05]")}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    {n.label}
                    {n.badge && <Icon icon={AiMagicIcon} size={15} className="text-primary" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <Link href="/products" aria-label="جستجو" className="hidden size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg sm:grid">
            <Icon icon={Search01Icon} />
          </Link>
          <ThemeToggle />
          <Link href="/favorites" aria-label="علاقه‌مندی‌ها" className="relative hidden size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg sm:grid">
            <Icon icon={FavouriteIcon} />
            {favs > 0 && <span className="absolute end-2 top-2 size-2 rounded-full bg-danger ring-2 ring-surface" />}
          </Link>
          <Link href="/cart" aria-label="سبد خرید" className="relative grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg">
            <Icon icon={ShoppingBag01Icon} />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-white"
                >
                  {new Intl.NumberFormat("fa-IR").format(count)}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <ButtonLink href="/join" size="sm" variant="inverse" className="ms-2 hidden md:inline-flex">
            ثبت فروشگاه
          </ButtonLink>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label="منو" aria-expanded={open} className="grid size-10 place-items-center rounded-xl text-fg hover:bg-surface-2 lg:hidden">
            <Icon icon={open ? Cancel01Icon : Menu01Icon} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass overflow-hidden border-t border-line lg:hidden"
          >
            <ul className="container-x flex flex-col gap-1 py-4">
              {nav.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link href={n.href} className={cn("flex items-center gap-2 rounded-xl px-4 py-3 text-[15px]", isActive(n.href) ? "bg-surface-2 font-semibold" : "text-muted")}>
                    {n.badge && <Icon icon={AiMagicIcon} size={18} className="text-primary" />}
                    {n.label}
                  </Link>
                </motion.li>
              ))}
              <li>
                <Link href="/favorites" className={cn("flex items-center gap-2 rounded-xl px-4 py-3 text-[15px]", isActive("/favorites") ? "bg-surface-2 font-semibold" : "text-muted")}>
                  <Icon icon={FavouriteIcon} size={18} />
                  علاقه‌مندی‌ها{favs > 0 && <span className="ms-auto text-xs text-subtle">{new Intl.NumberFormat("fa-IR").format(favs)}</span>}
                </Link>
              </li>
              <li className="mt-2">
                <ButtonLink href="/join" variant="inverse" className="w-full">
                  ثبت فروشگاه
                </ButtonLink>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
