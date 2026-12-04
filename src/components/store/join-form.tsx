"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories, cities, plans, type CategorySlug, type Plan } from "@/lib/data";
import { cn, toman } from "@/lib/utils";
import { PlanBadge } from "@/components/ui/bits";
import { Button, ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Icon, CheckmarkCircle02Icon, Location01Icon, ArrowLeft01Icon } from "@/components/ui/icon";

const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

/** Store signup request (mock). The real seller panel comes later. */
export function JoinForm() {
  const [f, setF] = useState({ name: "", slug: "", owner: "", phone: "", city: cities[0] });
  const [cats, setCats] = useState<CategorySlug[]>([]);
  const q = useSearchParams().get("plan");
  const [plan, setPlan] = useState<Plan>(plans.some((x) => x.id === q) ? (q as Plan) : "pro");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);

  const slug = f.slug || "your-store";
  const err = {
    name: f.name.trim().length < 2 ? "نام فروشگاه را وارد کن" : "",
    slug: !/^[a-z0-9-]{3,24}$/.test(f.slug) ? "فقط حروف کوچک انگلیسی، عدد و خط تیره (۳ تا ۲۴ کاراکتر)" : "",
    owner: f.owner.trim().length < 3 ? "نام مدیر فروشگاه را وارد کن" : "",
    phone: !/^09\d{9}$/.test(toLatin(f.phone)) ? "شماره را با ۰۹ و ۱۱ رقم وارد کن" : "",
    cats: cats.length ? "" : "حداقل یک دسته را انتخاب کن",
  };
  const ok = Object.values(err).every((e) => !e);
  const show = (k: keyof typeof err) => (tried ? err[k] : "");

  if (done)
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-lg flex-col items-center rounded-[28px] border border-line bg-surface px-6 py-12 text-center">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.1 }} className="grid size-16 place-items-center rounded-full bg-success text-white">
          <Icon icon={CheckmarkCircle02Icon} size={34} />
        </motion.span>
        <h2 className="mt-6 text-2xl font-extrabold">درخواستت ثبت شد</h2>
        <p className="mt-2 text-sm leading-7 text-muted">
          کارشناسان دکووی ظرف ۲۴ ساعت با شماره <span dir="ltr">{toLatin(f.phone)}</span> تماس می‌گیرند. پنل مدیریت فروشگاه به‌زودی در دسترس قرار می‌گیرد.
        </p>
        <span dir="ltr" className="mt-5 rounded-full bg-surface-2 px-4 py-2 font-sans text-sm font-medium">
          decov.ir/@{slug}
        </span>
        <ButtonLink href="/" className="mt-6">
          بازگشت به خانه
        </ButtonLink>
      </motion.div>
    );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return setTried(true);
          setDone(true);
        }}
        className="flex flex-col gap-6 rounded-[24px] border border-line bg-surface p-5 md:p-7"
      >
        <Group title="مشخصات فروشگاه">
          <Field label="نام فروشگاه" error={show("name")}>
            <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="مثلاً خانه رنگ آرا" />
          </Field>
          <Field label="آدرس اختصاصی" error={show("slug")}>
            <div dir="ltr" className="input flex items-center gap-0 px-0 focus-within:border-primary">
              <span className="ps-4 font-sans text-sm text-subtle">decov.ir/@</span>
              <input
                className="h-full min-w-0 flex-1 bg-transparent pe-4 font-sans text-sm outline-none"
                value={f.slug}
                onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                placeholder="your-store"
              />
            </div>
          </Field>
          <Field label="شهر">
            <Select value={f.city} onChange={(v) => setF({ ...f, city: v })} icon={<Icon icon={Location01Icon} size={18} />} options={cities.map((c) => ({ value: c, label: c }))} />
          </Field>
        </Group>

        <Group title="دسته‌بندی محصولات" error={show("cats")}>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {categories.map((c) => {
              const on = cats.includes(c.slug);
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCats(on ? cats.filter((x) => x !== c.slug) : [...cats, c.slug])}
                  className={cn("flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium transition-colors", on ? "border-primary bg-primary text-white" : "border-line hover:border-line-strong")}
                >
                  {on && <Icon icon={CheckmarkCircle02Icon} size={15} />}
                  {c.name}
                </button>
              );
            })}
          </div>
        </Group>

        <Group title="اطلاعات تماس">
          <Field label="نام مدیر فروشگاه" error={show("owner")}>
            <input className="input" value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })} placeholder="نام و نام خانوادگی" />
          </Field>
          <Field label="شماره موبایل" error={show("phone")}>
            <input className="input text-start" dir="ltr" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="09xxxxxxxxx" />
          </Field>
        </Group>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <p className="text-xs text-subtle">با ثبت درخواست، قوانین فروشندگان دکووی را می‌پذیری.</p>
          <Button type="submit" size="lg">
            ثبت درخواست
            <Icon icon={ArrowLeft01Icon} size={18} />
          </Button>
        </div>
      </form>

      <aside className="sticky top-24 flex flex-col gap-3 rounded-[24px] border border-line bg-surface p-5">
        <h2 className="text-base font-bold">انتخاب پلن</h2>
        {plans.map((p) => {
          const on = plan === p.id;
          return (
            <button key={p.id} type="button" onClick={() => setPlan(p.id)} className={cn("flex flex-col gap-1 rounded-2xl border p-4 text-start transition-colors", on ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong")}>
              <span className="flex items-center gap-2">
                <span className={cn("size-4 shrink-0 rounded-full border-2", on ? "border-[5px] border-primary bg-white" : "border-line-strong")} />
                <span className="text-sm font-bold">{p.name}</span>
                <PlanBadge plan={p.id} compact />
                <span className="ms-auto text-xs font-semibold">{p.monthly === null ? "توافقی" : `${toman(p.monthly)} / ماه`}</span>
              </span>
            </button>
          );
        })}
        <AnimatePresence mode="wait">
          <motion.div key={f.name + plan} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-center gap-3 rounded-2xl bg-surface-2 p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-lg font-bold text-white">{f.name.trim()[0] ?? "د"}</span>
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-1.5 truncate text-sm font-bold">
                {f.name.trim() || "نام فروشگاه"}
                <PlanBadge plan={plan} compact />
              </span>
              <span dir="ltr" className="truncate text-end font-sans text-xs text-muted">
                decov.ir/@{slug}
              </span>
            </span>
          </motion.div>
        </AnimatePresence>
        <p className="text-[11px] leading-5 text-subtle">پیش‌نمایش کارت فروشگاه تو در بازار دکووی</p>
      </aside>
    </div>
  );
}

function Group({ title, error, children }: { title: string; error?: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-4 sm:grid-cols-2">
      <legend className="mb-4 flex items-center gap-3 text-base font-bold">
        {title}
        {error && <span className="text-xs font-normal text-danger">{error}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] font-medium">{label}</span>
      {children}
      {error && <span className="text-xs text-danger">{error}</span>}
    </label>
  );
}
