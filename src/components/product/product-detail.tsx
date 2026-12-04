"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Product, Store } from "@/lib/data";
import { getCategory } from "@/lib/data";
import { PhotoRoom } from "@/components/room/photo-room";
import Image from "next/image";
import { Swatch } from "./product-card";
import { Badge, PlanBadge, Rating, StoreAvatar } from "@/components/ui/bits";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Icon,
  AiMagicIcon,
  ShoppingBag01Icon,
  CalculatorIcon,
  DeliveryTruck01Icon,
  SecurityCheckIcon,
  Package01Icon,
  MinusSignIcon,
  PlusSignIcon,
  ArrowLeft01Icon,
} from "@/components/ui/icon";
import { addToCart } from "@/lib/cart";
import { cn, fa, faDecimal, toman } from "@/lib/utils";
import { asset } from "@/lib/asset";

export function ProductGallery({ product }: { product: Product }) {
  const surface = product.surface[0];
  const views = [
    { id: "swatch", label: "بافت" },
    { id: "room", label: "در اتاق" },
  ] as const;
  const [v, setV] = useState<(typeof views)[number]["id"]>("swatch");

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-[28px] border border-line bg-surface-2 sm:aspect-[5/4]">
        <AnimatePresence mode="wait">
          <motion.div key={v} className="absolute inset-0" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            {v === "swatch" && <Swatch product={product} scale={product.scale} />}
            {v === "room" && (
              <PhotoRoom
                room={surface === "wall" ? "bedroom" : "living"}
                wall={surface === "wall" ? { key: product.id, texture: product.texture, scale: product.scale } : null}
                floor={surface === "floor" ? { key: product.id, texture: product.texture, scale: product.scale } : null}
              />
            )}
          </motion.div>
        </AnimatePresence>
        {product.isNew && <Badge tone="inverse" className="absolute start-4 top-4">جدید</Badge>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {views.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setV(x.id)}
            className={cn("relative flex h-20 items-end overflow-hidden rounded-2xl border p-2 text-start transition-all", v === x.id ? "border-primary ring-4 ring-primary/10" : "border-line opacity-80 hover:opacity-100")}
          >
            <div className="absolute inset-0">
              {x.id === "room" ? (
                <Image src={asset(`/images/room-${surface === "wall" ? "bedroom" : "living"}.webp`)} alt="" fill sizes="240px" className="object-cover" />
              ) : (
                <Swatch product={product} scale={50} />
              )}
            </div>
            <span className="glass relative rounded-md px-1.5 py-0.5 text-[11px] font-medium">{x.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const toLatinDigits = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/** 3D illustration slot (public/images/<id>.webp, see image-prompts.txt); falls back to a line icon until it exists. */
function IconArt({ id, icon }: { id: string; icon: React.ComponentProps<typeof Icon>["icon"] }) {
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  return (
    <span className="relative grid size-14 place-items-center">
      {state !== "ok" && (
        <span className="grid size-11 place-items-center rounded-2xl bg-surface-2 text-fg">
          <Icon icon={icon} size={22} />
        </span>
      )}
      {state !== "missing" && (
        <Image src={asset(`/images/${id}.webp`)} alt="" width={56} height={56} ref={(img) => { if (img?.complete) setState(img.naturalWidth ? "ok" : "missing"); }} onLoad={() => setState("ok")} onError={() => setState("missing")} className={cn("absolute inset-0 size-14 object-contain transition-opacity duration-300", state === "ok" ? "opacity-100" : "opacity-0")} />
      )}
    </span>
  );
}

export function PurchaseBox({ product, store }: { product: Product; store: Store }) {
  const [area, setArea] = useState(20);
  const [extra, setExtra] = useState(true);
  const ai = store.plan !== "starter";
  const needed = area * (extra ? 1.1 : 1);
  const units = Math.max(1, Math.ceil(needed / product.coverage));
  const total = units * product.price;
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{getCategory(product.category)!.name}</Badge>
          {product.surface.map((s) => (
            <Badge key={s} tone={s === "wall" ? "primary" : "accent"}>
              مناسب {s === "wall" ? "دیوار" : "کف"}
            </Badge>
          ))}
        </div>
        <h1 className="text-2xl font-extrabold leading-[1.5] tracking-tight md:text-[32px]">{product.name}</h1>
        <div className="flex items-center gap-4 text-sm">
          <Rating value={product.rating} count={product.reviews} className="text-sm" />
          <span className="h-4 w-px bg-line" />
          <span className={cn("text-xs", product.stock < 20 ? "text-accent" : "text-success")}>
            {product.stock < 20 ? `فقط ${fa(product.stock)} ${product.unit} باقی مانده` : "موجود در انبار"}
          </span>
        </div>
      </div>

      <Link href={`/stores/${store.slug}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-line-strong">
        <StoreAvatar store={store} size={44} />
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-1.5 text-sm font-bold">
            {store.name}
            <PlanBadge plan={store.plan} compact />
          </span>
          <span className="text-xs text-muted">
            {store.city} · امتیاز {faDecimal(store.rating)}
          </span>
        </div>
        <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-surface-2 pe-2 ps-3 text-xs font-medium text-fg transition-colors group-hover:bg-fg group-hover:text-bg">
          مشاهده فروشگاه
          <Icon icon={ArrowLeft01Icon} size={14} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
        </span>
      </Link>

      <div className="flex items-end gap-3">
        <span className="text-3xl font-extrabold tracking-tight">{fa(product.price)}</span>
        <span className="pb-1 text-sm text-muted">تومان / {product.unit}</span>
        {off > 0 && (
          <>
            <span className="pb-1 text-sm text-subtle line-through">{fa(product.oldPrice!)}</span>
            <Badge className="mb-1.5 bg-accent text-white ring-0">٪{fa(off)}</Badge>
          </>
        )}
      </div>

      {/* calculator */}
      <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-surface p-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Icon icon={CalculatorIcon} size={18} className="text-primary" />
          محاسبه مقدار مورد نیاز
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[13px] text-muted">متراژ {product.surface[0] === "wall" ? "دیوار" : "کف"}</span>
          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-2 p-1">
            <button type="button" aria-label="کم کردن" onClick={() => setArea((a) => Math.max(1, a - 1))} className="grid size-8 place-items-center rounded-lg hover:bg-surface">
              <Icon icon={MinusSignIcon} size={16} />
            </button>
            <input
              type="text"
              inputMode="numeric"
              aria-label="متراژ"
              value={fa(area)}
              onChange={(e) => {
                const n = parseInt(toLatinDigits(e.target.value).replace(/\D/g, ""), 10);
                setArea(Math.min(9999, Math.max(1, n || 1)));
              }}
              onFocus={(e) => e.target.select()}
              className="w-14 bg-transparent text-center text-sm font-bold outline-none"
            />
            <button type="button" aria-label="زیاد کردن" onClick={() => setArea((a) => a + 1)} className="grid size-8 place-items-center rounded-lg hover:bg-surface">
              <Icon icon={PlusSignIcon} size={16} />
            </button>
            <span className="pe-2 ps-1 text-xs text-muted">متر مربع</span>
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted">
          <input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} className="size-4 accent-[var(--primary)]" />
          ۱۰٪ اضافه برای پرت و برش
        </label>
        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
          <span className="text-sm">
            <span className="font-bold">{fa(units)}</span> {product.unit}
          </span>
          <motion.span key={total} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-base font-extrabold">
            {toman(total)}
          </motion.span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg" variant="inverse" className="flex-1" onClick={() => addToCart(product.id, units, product.name)}>
          <Icon icon={ShoppingBag01Icon} size={20} />
          افزودن به سبد
        </Button>
        {ai ? (
          <ButtonLink href={`/visualizer?product=${product.id}`} size="lg" className="flex-1">
            <Icon icon={AiMagicIcon} size={20} />
            امتحان در اتاق من
          </ButtonLink>
        ) : (
          <Button size="lg" variant="outline" className="flex-1" disabled title="این فروشگاه هنوز امکان امتحان در اتاق را فعال نکرده">
            <Icon icon={AiMagicIcon} size={20} />
            امتحان در اتاق (غیرفعال)
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { id: "icon-shipping", i: DeliveryTruck01Icon, t: "ارسال به سراسر کشور", d: "مستقیم از انبار فروشگاه" },
          { id: "icon-authentic", i: SecurityCheckIcon, t: "ضمانت اصالت کالا", d: "از فروشگاه‌های تأییدشده" },
          { id: "icon-return", i: Package01Icon, t: "۷ روز مهلت مرجوعی", d: "بدون پرسش اضافه" },
        ].map((x) => (
          <div key={x.t} className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-surface px-2 pb-3 pt-2">
            <IconArt id={x.id} icon={x.i} />
            <span className="mt-1 text-[12px] font-semibold leading-5">{x.t}</span>
            <span className="text-[10.5px] leading-4 text-subtle">{x.d}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
