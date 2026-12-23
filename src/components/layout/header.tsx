"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";
import { ButtonLink } from "@/components/ui/button";
import { ImageSlot } from "@/components/ui/image-slot";
import { Icon, Menu01Icon, Cancel01Icon, ShoppingBag01Icon, AiMagicIcon, FavouriteIcon, ArrowDown01Icon, Search01Icon } from "@/components/ui/icon";
import { useCartCount } from "@/lib/cart";
import { categories } from "@/lib/data";
import { useFavorites } from "@/lib/favorites";
import { useScrollLock } from "@/lib/scroll-lock";
import { cx } from "@/lib/cx";
import { fa } from "@/lib/utils";

const nav = [
  { href: "/", label: "خانه" },
  { href: "/products", label: "محصولات" },
  { href: "/stores", label: "فروشگاه‌ها" },
  { href: "/products?offers=1", label: "تخفیف‌دارها", wide: true },
  { href: "/visualizer", label: "اتاق هوشمند", badge: true },
  { href: "/pricing", label: "همکاری با ما", wide: true },
];

const iconButton = "relative grid size-11 place-items-center rounded-xl transition-colors hover:bg-surface-2";

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState<"none" | "mobile" | "categories" | "search">("none");
  useScrollLock(menu !== "none");
  const count = useCartCount();
  const favs = useFavorites().length;

  // links close the menus themselves; this covers Esc and clicks elsewhere
  useEffect(() => {
    if (menu === "none") return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu("none");
    const down = (e: PointerEvent) => !(e.target as Element).closest("[data-menu]") && setMenu("none");
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down);
    };
  }, [menu]);

  const close = () => setMenu("none");
  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("?") && pathname.startsWith(href));
  const toggle = (m: typeof menu) => setMenu(menu === m ? "none" : m);
  const item = "flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm transition-colors xl:px-3";

  return (
    <header className="container-x sticky top-0 z-(--z-sticky) pt-2 md:pt-3">
      {/* the page steps back while a menu is open; a press on it closes the menu */}
      {menu !== "none" && <div aria-hidden className="fixed inset-0 -z-10 animate-veil bg-bg/55 backdrop-blur-md" />}
      <div className="glass flex h-14 items-center justify-between gap-2 rounded-2xl pe-1.5 ps-3 md:h-15 md:ps-4">
        <Logo />
        <nav aria-label="منوی اصلی" className="hidden items-center gap-1 lg:flex xl:gap-3">
          <button
            data-menu
            type="button"
            onClick={() => toggle("categories")}
            aria-expanded={menu === "categories"}
            aria-controls="category-menu"
            className={cx(item, "text-fg hover:bg-primary-soft", menu === "categories" && "bg-primary-soft")}
          >
            دسته‌بندی‌ها
            <Icon icon={ArrowDown01Icon} size={16} className={cx("transition-transform duration-200", menu === "categories" && "rotate-180")} />
          </button>
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={close}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={cx(item, "hover:bg-primary-soft", isActive(n.href) ? "bg-primary-soft font-semibold text-primary" : "text-fg", n.wide && "hidden xl:flex")}
            >
              {n.badge && <Icon icon={AiMagicIcon} size={16} className="text-primary" />}
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center">
          <button
            data-menu
            type="button"
            onClick={() => toggle("search")}
            aria-label="جستجو"
            aria-expanded={menu === "search"}
            aria-controls="search-panel"
            className={cx(iconButton, menu === "search" ? "bg-primary-soft text-primary" : "text-muted hover:text-fg")}
          >
            <Icon icon={Search01Icon} />
          </button>
          <Link href="/favorites" aria-label="علاقه‌مندی‌ها" className={cx(iconButton, "text-muted hover:text-fg max-sm:hidden")}>
            <Icon icon={FavouriteIcon} />
            {favs > 0 && <span className="absolute end-2.5 top-2.5 size-2 rounded-full bg-primary" />}
          </Link>
          <Link href="/cart" aria-label={count ? `سبد خرید، ${fa(count)} کالا` : "سبد خرید"} className={cx(iconButton, "text-muted hover:text-fg")}>
            <Icon icon={ShoppingBag01Icon} />
            {count > 0 && <span className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary-solid px-1 text-2xs font-bold text-white">{fa(count)}</span>}
          </Link>
          <ButtonLink href="/join" size="lg" className="ms-2 me-1 hidden lg:inline-flex">
            ثبت فروشگاه
          </ButtonLink>
          <button data-menu type="button" onClick={() => toggle("mobile")} aria-label="منو" aria-expanded={menu === "mobile"} className={cx(iconButton, "text-fg lg:hidden")}>
            <Icon icon={menu === "mobile" ? Cancel01Icon : Menu01Icon} />
          </button>
        </div>
      </div>

      {menu === "mobile" && (
        <nav data-menu aria-label="منوی موبایل" className="scroll-thin popover absolute inset-x-5 top-full mt-2 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl md:inset-x-8 lg:hidden">
          <ul className="flex flex-col gap-1 p-2">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={close} className={cx("flex h-12 items-center gap-2 rounded-lg px-4 text-base", isActive(n.href) ? "bg-primary-soft font-semibold text-primary" : "text-fg")}>
                  {n.badge && <Icon icon={AiMagicIcon} size={18} className="text-primary" />}
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="sm:hidden">
              <Link href="/favorites" onClick={close} className="flex h-12 items-center gap-2 rounded-lg px-4 text-base text-fg">
                علاقه‌مندی‌ها
              </Link>
            </li>
            <li className="mt-2">
              <ButtonLink href="/join" onClick={close} size="xl" className="w-full">
                ثبت فروشگاه
              </ButtonLink>
            </li>
          </ul>
        </nav>
      )}
      {menu === "categories" && (
        <div data-menu id="category-menu" className="popover bg-surface/70! backdrop-blur-2xl absolute inset-x-8 top-full mt-2 hidden rounded-2xl p-2 lg:block">
          <ul className="grid grid-cols-4 gap-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} onClick={close} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-2">
                  <ImageSlot id={c.image} alt="" label={false} sizes="56px" className="size-14 shrink-0 rounded-lg" />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-semibold">{c.name}</span>
                    <span className="truncate text-xs text-muted">{c.blurb}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {menu === "search" && (
        <div data-menu id="search-panel" className="popover bg-surface/80! backdrop-blur-2xl absolute inset-x-5 top-full mt-2 rounded-2xl p-2 md:inset-x-8 lg:start-auto lg:w-xl">
          <SearchBox id="search" autoFocus onDone={close} />
        </div>
      )}
    </header>
  );
}
