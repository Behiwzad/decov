"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { FREE_SHIPPING, groupCart, removeFromCart, setQty, useCartLines, type StoreGroup } from "@/lib/cart";
import { textureStyle } from "@/lib/texture";
import { cn, fa, toman } from "@/lib/utils";
import { PlanBadge, StoreAvatar } from "@/components/ui/bits";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon, AiMagicIcon, Delete02Icon, ArrowLeft01Icon, PlusSignIcon, MinusSignIcon } from "@/components/ui/icon";

export const useMounted = () => useSyncExternalStore(
  () => () => {},
  () => true,
  () => false,
);

export function CartView() {
  const lines = useCartLines();
  const mounted = useMounted();
  const c = groupCart(lines);

  if (!mounted) return <div className="h-80 animate-pulse rounded-[28px] bg-surface" />;

  if (!c.groups.length)
    return (
      <EmptyState kind="cart" title="سبد خریدت خالی است" desc="محصولی را در اتاق خودت امتحان کن و اگر پسندیدی به سبد اضافه کن." className="rounded-[28px] border border-dashed border-line-strong">
        <ButtonLink href="/visualizer">
          <Icon icon={AiMagicIcon} size={18} />
          امتحان در اتاق
        </ButtonLink>
        <ButtonLink href="/products" variant="outline">
          مشاهده محصولات
        </ButtonLink>
      </EmptyState>
    );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {c.groups.map((g) => (
            <StoreParcel key={g.store.slug} g={g} />
          ))}
        </AnimatePresence>
      </div>
      <Summary c={c} cta={<ButtonLink href="/checkout" size="lg" className="w-full">ادامه فرآیند خرید <Icon icon={ArrowLeft01Icon} size={18} /></ButtonLink>} />
    </div>
  );
}

function StoreParcel({ g }: { g: StoreGroup }) {
  const left = FREE_SHIPPING - g.subtotal;
  return (
    <motion.section layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden rounded-[24px] border border-line bg-surface">
      <header className="flex items-center gap-3 border-b border-line px-5 py-4">
        <StoreAvatar store={g.store} size={36} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Link href={`/stores/${g.store.slug}`} className="flex items-center gap-1.5 text-sm font-bold hover:text-primary">
            <span className="truncate">{g.store.name}</span>
            <PlanBadge plan={g.store.plan} compact />
          </Link>
          <span className="text-xs text-muted">ارسال جداگانه از {g.store.city}</span>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium", g.shipping ? "bg-surface-2 text-muted" : "bg-success-soft text-success")}>
          {g.shipping ? `ارسال ${toman(g.shipping)}` : "ارسال رایگان"}
        </span>
      </header>

      {g.shipping > 0 && (
        <div className="flex items-center gap-3 border-b border-line px-5 py-3 text-xs text-muted">
          <span className="shrink-0">{toman(left)} تا ارسال رایگان</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
            <motion.span className="block h-full rounded-full bg-success" initial={false} animate={{ width: `${Math.min(100, (g.subtotal / FREE_SHIPPING) * 100)}%` }} />
          </span>
        </div>
      )}

      <ul className="divide-y divide-line">
        <AnimatePresence initial={false}>
          {g.items.map(({ product: p, qty, total, saved }) => (
            <motion.li key={p.id} layout exit={{ opacity: 0, height: 0 }} className="flex gap-4 px-5 py-4">
              <Link href={`/products/${p.id}`} className="size-20 shrink-0 overflow-hidden rounded-2xl ring-1 ring-inset ring-black/10">
                <span className="block h-full w-full" style={textureStyle(p.texture, 56)} />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link href={`/products/${p.id}`} className="truncate text-[15px] font-semibold hover:text-primary">
                  {p.name}
                </Link>
                <span className="text-xs text-muted">
                  {p.size} · {p.finish}
                </span>
                <span className="text-xs text-muted">
                  {toman(p.price)} / {p.unit}
                </span>
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <Stepper value={qty} unit={p.unit} onChange={(v) => setQty(p.id, v)} />
                  <div className="flex flex-col items-end">
                    {saved > 0 && <span className="text-[11px] text-success">{toman(saved)} تخفیف</span>}
                    <span className="text-[15px] font-extrabold">{toman(total)}</span>
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => removeFromCart(p.id)} aria-label="حذف از سبد" className="grid size-8 shrink-0 place-items-center self-start rounded-lg text-subtle transition-colors hover:bg-surface-2 hover:text-danger">
                <Icon icon={Delete02Icon} size={17} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </motion.section>
  );
}

export function Stepper({ value, unit, onChange }: { value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div className="flex h-10 items-center gap-1 rounded-xl border border-line p-1">
      <button type="button" onClick={() => onChange(value + 1)} aria-label="افزایش" className="grid size-8 place-items-center rounded-lg text-fg hover:bg-surface-2">
        <Icon icon={PlusSignIcon} size={15} />
      </button>
      <motion.span key={value} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="min-w-14 text-center text-sm font-bold">
        {fa(value)} <span className="text-[10px] font-normal text-muted">{unit}</span>
      </motion.span>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="کاهش" className="grid size-8 place-items-center rounded-lg text-fg hover:bg-surface-2">
        <Icon icon={value === 1 ? Delete02Icon : MinusSignIcon} size={15} className={value === 1 ? "text-danger" : ""} />
      </button>
    </div>
  );
}

export function Summary({ c, cta, children }: { c: ReturnType<typeof groupCart>; cta?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <aside className="sticky top-24 flex flex-col gap-4 rounded-[24px] border border-line bg-surface p-5">
      <h2 className="text-base font-bold">خلاصه سفارش</h2>
      {children}
      <dl className="flex flex-col gap-3 text-sm">
        <Row k={`قیمت کالاها (${fa(c.count)})`} v={toman(c.subtotal + c.saved)} />
        {c.saved > 0 && <Row k="سود شما از خرید" v={`− ${toman(c.saved)}`} className="text-success" />}
        <Row k={`هزینه ارسال (${fa(c.groups.length)} مرسوله)`} v={c.shipping ? toman(c.shipping) : "رایگان"} />
      </dl>
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-sm text-muted">مبلغ قابل پرداخت</span>
        <span className="text-xl font-extrabold">{toman(c.total)}</span>
      </div>
      {cta}
      <p className="text-center text-[11px] leading-5 text-subtle">سفارش هر فروشگاه جداگانه ارسال می‌شود. تا ۷ روز امکان مرجوعی وجود دارد.</p>
    </aside>
  );
}

function Row({ k, v, className }: { k: string; v: string; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <dt className={cn(!className && "text-muted")}>{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}

export { Button };
