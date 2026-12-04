"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { clearCart, groupCart, useCartLines } from "@/lib/cart";
import { cities } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { cn, fa, toman } from "@/lib/utils";
import { StoreAvatar } from "@/components/ui/bits";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Icon, CheckmarkCircle02Icon, Location01Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@/components/ui/icon";
import { Summary, useMounted } from "./cart-view";

const steps = ["آدرس و مشخصات", "روش ارسال", "پرداخت"] as const;
type Ship = "store" | "freight" | "pickup";
const shipping: { id: Ship; name: string; desc: string; extra: number }[] = [
  { id: "store", name: "ارسال توسط فروشگاه", desc: "۲ تا ۴ روز کاری", extra: 0 },
  { id: "freight", name: "باربری سریع", desc: "۲۴ ساعته · مناسب کالای حجیم", extra: 450_000 },
  { id: "pickup", name: "تحویل حضوری", desc: "از انبار فروشگاه", extra: 0 },
];

const orderId = () => `DV-${Math.floor(100000 + Math.random() * 900000)}`;

/**
 * Checkout: address → shipping per store → payment → confirmation.
 * Payment is a demo step — nothing is charged until a real gateway is wired in.
 */
export function CheckoutFlow() {
  const lines = useCartLines();
  const mounted = useMounted();
  const c = groupCart(lines);
  const [step, setStep] = useState(0);
  const [addr, setAddr] = useState({ name: "", phone: "", city: cities[0], address: "", postal: "" });
  const [ship, setShip] = useState<Record<string, Ship>>({});
  const [pay, setPay] = useState<"online" | "card">("online");
  const [order, setOrder] = useState<{ id: string; total: number; parcels: number } | null>(null);
  const [tried, setTried] = useState(false);

  if (!mounted) return <div className="h-96 animate-pulse rounded-[28px] bg-surface" />;
  if (order) return <Done order={order} />;
  if (!c.groups.length)
    return (
      <EmptyState kind="cart" title="سبد خریدت خالی است" desc="برای ادامه خرید، اول محصولی به سبد اضافه کن." className="rounded-[28px] border border-dashed border-line-strong">
        <ButtonLink href="/products">مشاهده محصولات</ButtonLink>
      </EmptyState>
    );

  const extra = c.groups.reduce((s, g) => s + (shipping.find((x) => x.id === (ship[g.store.slug] ?? "store"))!.extra || 0), 0);
  const pickupSaved = c.groups.reduce((s, g) => s + ((ship[g.store.slug] ?? "store") === "pickup" ? g.shipping : 0), 0);
  const total = c.total + extra - pickupSaved;
  const addrOk = addr.name.trim().length > 2 && /^09\d{9}$/.test(addr.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))) && addr.address.trim().length > 8;

  const next = () => {
    if (step === 0 && !addrOk) return setTried(true);
    if (step < 2) return setStep(step + 1);
    setOrder({ id: orderId(), total, parcels: c.groups.length });
    clearCart();
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-4">
        {/* stepper */}
        <ol className="grid grid-cols-3 gap-2 rounded-[20px] border border-line bg-surface p-2">
          {steps.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => setStep(i)}
                className={cn("relative flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-medium transition-colors", i === step ? "text-white" : i < step ? "text-fg hover:bg-surface-2" : "text-subtle")}
              >
                {i === step && <motion.span layoutId="co-step" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className={cn("relative grid size-6 place-items-center rounded-full text-[11px] font-bold", i === step ? "bg-white/20" : i < step ? "bg-success text-white" : "bg-surface-2")}>
                  {i < step ? <Icon icon={CheckmarkCircle02Icon} size={14} /> : fa(i + 1)}
                </span>
                <span className="relative hidden sm:inline">{s}</span>
              </button>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          <motion.section
            key={step}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-5 rounded-[24px] border border-line bg-surface p-5 md:p-6"
          >
            {step === 0 && (
              <>
                <Head title="گیرنده و آدرس" desc="سفارش همه فروشگاه‌ها به این آدرس ارسال می‌شود." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="نام و نام خانوادگی" error={tried && addr.name.trim().length < 3 ? "نام را کامل بنویس" : undefined}>
                    <input value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} className="input" placeholder="مثلاً سارا محمدی" />
                  </Field>
                  <Field label="شماره موبایل" error={tried && !/^0?9\d{9}$/.test(addr.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))) ? "شماره را با ۰۹ و ۱۱ رقم وارد کن" : undefined}>
                    <input value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} className="input text-start" inputMode="tel" dir="ltr" placeholder="09xxxxxxxxx" />
                  </Field>
                  <Field label="شهر">
                    <Select value={addr.city} onChange={(v) => setAddr({ ...addr, city: v })} icon={<Icon icon={Location01Icon} size={18} />} options={cities.map((c) => ({ value: c, label: c }))} />
                  </Field>
                  <Field label="کد پستی (اختیاری)">
                    <input value={addr.postal} onChange={(e) => setAddr({ ...addr, postal: e.target.value })} className="input" inputMode="numeric" dir="ltr" placeholder="۱۰ رقم" />
                  </Field>
                  <Field label="نشانی کامل" className="sm:col-span-2" error={tried && addr.address.trim().length < 9 ? "نشانی را کامل‌تر بنویس" : undefined}>
                    <textarea value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} rows={3} className="input h-auto py-3" placeholder="خیابان، کوچه، پلاک، واحد" />
                  </Field>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <Head title="روش ارسال" desc="هر فروشگاه مرسوله خودش را جداگانه ارسال می‌کند؛ برای هر کدام روش را انتخاب کن." />
                {c.groups.map((g) => (
                  <div key={g.store.slug} className="flex flex-col gap-3 rounded-2xl border border-line p-4">
                    <div className="flex items-center gap-3">
                      <StoreAvatar store={g.store} size={32} />
                      <span className="flex-1 text-sm font-bold">{g.store.name}</span>
                      <span className="flex [&>*+*]:-ms-2">
                        {g.items.slice(0, 4).map((i) => (
                          <span key={i.product.id} className="size-7 rounded-lg ring-2 ring-surface" style={textureStyle(i.product.texture, 20)} />
                        ))}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {shipping.map((s) => {
                        const on = (ship[g.store.slug] ?? "store") === s.id;
                        const fee = s.id === "pickup" ? 0 : g.shipping + s.extra;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setShip({ ...ship, [g.store.slug]: s.id })}
                            className={cn("flex flex-col gap-1 rounded-xl border p-3 text-start transition-colors", on ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong")}
                          >
                            <span className="flex items-center justify-between gap-2 text-[13px] font-semibold">
                              {s.name}
                              <span className={cn("size-4 shrink-0 rounded-full border-2", on ? "border-[5px] border-primary bg-white" : "border-line-strong")} />
                            </span>
                            <span className="text-[11px] text-muted">{s.desc}</span>
                            <span className="text-xs font-bold">{fee ? toman(fee) : "رایگان"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </>
            )}

            {step === 2 && (
              <>
                <Head title="پرداخت" desc="مرحله پرداخت نمایشی است؛ هیچ مبلغی کسر نمی‌شود." />
                <div className="grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      ["online", "درگاه پرداخت اینترنتی", "پرداخت با همه کارت‌های عضو شتاب"],
                      ["card", "پرداخت در محل", "فقط برای سفارش‌های زیر ۱۰ میلیون تومان"],
                    ] as const
                  ).map(([id, t, d]) => (
                    <button key={id} type="button" onClick={() => setPay(id)} className={cn("flex flex-col gap-1 rounded-2xl border p-4 text-start transition-colors", pay === id ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong")}>
                      <span className="text-sm font-semibold">{t}</span>
                      <span className="text-xs text-muted">{d}</span>
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl bg-surface-2 p-4 text-[13px] leading-7 text-muted">
                  <b className="text-fg">ارسال به:</b> {addr.name} · {addr.city}، {addr.address}
                  <button type="button" onClick={() => setStep(0)} className="ms-2 text-primary hover:underline">
                    ویرایش
                  </button>
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-line pt-5">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => setStep(step - 1)}>
                  <Icon icon={ArrowRight01Icon} size={18} />
                  مرحله قبل
                </Button>
              ) : (
                <ButtonLink href="/cart" variant="ghost">
                  <Icon icon={ArrowRight01Icon} size={18} />
                  بازگشت به سبد
                </ButtonLink>
              )}
              <Button size="lg" onClick={next}>
                {step < 2 ? "ادامه" : `پرداخت ${toman(total)}`}
                <Icon icon={ArrowLeft01Icon} size={18} />
              </Button>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      <Summary c={{ ...c, shipping: c.shipping + extra - pickupSaved, total }}>
        <ul className="flex flex-col gap-2 border-b border-line pb-4">
          {c.groups.flatMap((g) => g.items).map((i) => (
            <li key={i.product.id} className="flex items-center gap-3 text-[13px]">
              <span className="size-9 shrink-0 rounded-lg ring-1 ring-inset ring-black/10" style={textureStyle(i.product.texture, 24)} />
              <span className="min-w-0 flex-1 truncate">{i.product.name}</span>
              <span className="shrink-0 text-xs text-muted">× {fa(i.qty)}</span>
            </li>
          ))}
        </ul>
      </Summary>
    </div>
  );
}

function Head({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm text-muted">{desc}</p>
    </div>
  );
}

function Field({ label, error, className, children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-[13px] font-medium">{label}</span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-danger">
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

function Done({ order }: { order: { id: string; total: number; parcels: number } }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-lg flex-col items-center rounded-[28px] border border-line bg-surface px-6 py-12 text-center">
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.1 }} className="grid size-16 place-items-center rounded-full bg-success text-white">
        <Icon icon={CheckmarkCircle02Icon} size={34} />
      </motion.span>
      <h2 className="mt-6 text-2xl font-extrabold">سفارشت ثبت شد!</h2>
      <p className="mt-2 text-sm leading-7 text-muted">
        {fa(order.parcels)} مرسوله از فروشگاه‌ها برایت ارسال می‌شود. وضعیت سفارش را پیامک می‌کنیم.
      </p>
      <dl className="mt-6 grid w-full grid-cols-2 gap-2 text-start">
        <div className="rounded-2xl bg-surface-2 p-4">
          <dt className="text-[11px] text-muted">کد سفارش</dt>
          <dd dir="ltr" className="text-end text-base font-bold">
            {order.id}
          </dd>
        </div>
        <div className="rounded-2xl bg-surface-2 p-4">
          <dt className="text-[11px] text-muted">مبلغ پرداختی</dt>
          <dd className="text-base font-bold">{toman(order.total)}</dd>
        </div>
      </dl>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/products">ادامه خرید</ButtonLink>
        <Link href="/visualizer" className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium text-muted hover:text-fg">
          طراحی اتاق بعدی
        </Link>
      </div>
    </motion.div>
  );
}
