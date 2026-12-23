"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PhotoRoom, isRoomId, rooms, type Finish, type RoomId } from "@/components/room/photo-room";
import { ScrollTabs } from "@/components/ui/scroll-tabs";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { categories, getProduct, getStore, products, stores, type Product, type Surface } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { addToCart, toast } from "@/lib/cart";
import { cn, fa, toman } from "@/lib/utils";
import { StoreAvatar } from "@/components/ui/bits";
import { Button } from "@/components/ui/button";
import {
  Icon,
  Upload01Icon,
  Camera01Icon,
  RefreshIcon,
  ViewIcon,
  Layers01Icon,
  Search01Icon,
  Share08Icon,
  ShoppingBag01Icon,
  CheckmarkCircle02Icon,
  Tick02Icon,
  ScanIcon,
  Delete02Icon,
  ArrowLeft01Icon,
  Image01Icon,
  Download01Icon,
} from "@/components/ui/icon";
import { ImageSlot } from "@/components/ui/image-slot";
import { CameraDialog } from "./camera-dialog";
import { PhotoStage } from "./photo-stage";
import { exportImage, type ExportFormat } from "@/lib/compose";
import { asset } from "@/lib/asset";

type Phase = "scanning" | "ready";
type Source = { kind: "preset"; id: RoomId } | { kind: "photo"; url: string; mask?: string };

/** Test photos for the real model: public/images/sample-room-01..20.webp */
const samples = [
  "پذیرایی مدرن روشن", "پذیرایی کلاسیک", "اتاق خواب مینیمال", "اتاق خواب مستر", "اتاق کودک",
  "آشپزخانه اپن", "آشپزخانه کوچک", "نشیمن آپارتمان کوچک", "اتاق کار خانگی", "ناهارخوری",
  "راهروی ورودی", "سرویس بهداشتی", "نشیمن اسکاندیناوی", "اتاق نوجوان", "سالن با سقف بلند",
  "اتاق مهمان", "اتاق زیرشیروانی", "اتاق خالی بازسازی‌شده", "دفتر کار کوچک", "نشیمن در نور شب",
].map((name, i) => ({ id: `sample-room-${String(i + 1).padStart(2, "0")}`, name }));

const finish = (p: Product | null | undefined): Finish | null => (p ? { key: p.id, texture: p.texture, scale: p.scale } : null);

export function Visualizer() {
  const params = useSearchParams();
  const initialProduct = getProduct(params.get("product") ?? "");
  const roomParam = params.get("room");
  const initialRoom: RoomId = isRoomId(roomParam) ? roomParam : initialProduct?.surface[0] === "wall" ? "bedroom" : "living";

  const [source, setSource] = useState<Source>({ kind: "preset", id: initialRoom });
  const [phase, setPhase] = useState<Phase>("scanning");
  const [loadedRoom, setLoadedRoom] = useState<RoomId | null>(null);
  const working = phase === "scanning" || (source.kind === "preset" && loadedRoom !== source.id);
  const [surface, setSurface] = useState<Surface>(initialProduct?.surface[0] ?? "floor");
  const [applied, setApplied] = useState<{ wall: Product | null; floor: Product | null }>(() => ({
    wall: getProduct(params.get("wall") ?? "") ?? null,
    floor: getProduct(params.get("floor") ?? "") ?? null,
  }));
  const [masks, setMasks] = useState(false);
  // clean = the real photo, no tint, labels or masks
  const [clean, setClean] = useState(false);
  // the selected surface is tinted only briefly after it is picked
  const [hint, setHint] = useState(false);
  const choose = (s: Surface) => {
    setSurface(s);
    setHint(true);
  };
  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(false), 1400);
    return () => clearTimeout(t);
  }, [hint, surface]);
  const [comparing, setComparing] = useState(false);
  const pending = useRef<Product | undefined>(initialProduct);

  // simulate the model pass whenever the room changes
  const runScan = useCallback(() => {
    setPhase("scanning");
    const t = setTimeout(() => {
      setPhase("ready");
      if (pending.current) {
        const p = pending.current;
        pending.current = undefined;
        setApplied((a) => ({ ...a, [p.surface[0]]: p }));
      }
    }, 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (source.kind === "preset") return runScan();
  }, [source, runScan]);

  const apply = (p: Product) => {
    if (!p.surface.includes(surface)) return;
    setApplied((a) => ({ ...a, [surface]: a[surface]?.id === p.id ? null : p }));
  };

  const onUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) return toast("فقط فایل تصویری پشتیبانی می‌شود");
    const url = URL.createObjectURL(file);
    setSource({ kind: "photo", url });
    setPhase("scanning");
  };

  const onSample = async (id: string) => {
    const url = asset(`/images/${id}.webp`);
    const res = await fetch(url, { method: "HEAD" }).catch(() => null);
    if (!res?.ok) return toast("این عکس نمونه هنوز ساخته نشده", `public/images/${id}.webp`);
    setSource({ kind: "photo", url, mask: asset(`/masks/${id}.png`) });
    setPhase("scanning");
  };

  const [split, setSplit] = useState<number | null>(null);

  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const resultRef = useRef<HTMLCanvasElement | null>(null);
  const download = (f: ExportFormat) => {
    if (source.kind !== "photo" || phase !== "ready" || !resultRef.current?.width || !baseRef.current) {
      return toast("دانلود برای عکس واقعی فعال است", "یک عکس آپلود کن یا از عکس‌های نمونه انتخاب کن");
    }
    exportImage(resultRef.current, baseRef.current, f);
  };

  const share = async () => {
    const u = new URL(location.href);
    u.search = "";
    if (source.kind === "preset") u.searchParams.set("room", source.id);
    if (applied.wall) u.searchParams.set("wall", applied.wall.id);
    if (applied.floor) u.searchParams.set("floor", applied.floor.id);
    try {
      await navigator.clipboard.writeText(u.toString());
    } catch {}
    toast("لینک طراحی کپی شد", "این لینک را برای دیگران بفرست");
  };

  const shownWall = comparing ? null : applied.wall;
  const shownFloor = comparing ? null : applied.floor;
  const total = (applied.wall?.price ?? 0) + (applied.floor?.price ?? 0);

  return (
    <div className="grid gap-4 lg:h-full lg:grid-cols-[232px_1fr_292px] lg:gap-3 xl:grid-cols-[272px_1fr_340px]">
      {/* ─────────── Rooms panel ─────────── */}
      <aside className="order-3 flex flex-col gap-4 overflow-hidden rounded-3xl panel p-4 lg:order-1">
        <PanelTitle icon={Image01Icon}>انتخاب اتاق</PanelTitle>
        <UploadBox onFile={onUpload} />
        <div className="flex items-center justify-between">
          <PanelTitle icon={Image01Icon}>اتاق‌های نمونه</PanelTitle>
          <span className="text-xs text-subtle">{fa(rooms.length + samples.length)} عکس</span>
        </div>
        <div className="scroll-thin -mx-1 max-h-[420px] min-h-0 overflow-y-auto lg:max-h-none lg:flex-1">
          <div className="grid auto-rows-max grid-cols-2 content-start gap-2 p-1">
          {[
            ...rooms.map((r) => ({ id: `room-${r.id}`, name: r.name, room: r.id as RoomId | null })),
            ...samples.map((x) => ({ ...x, room: null as RoomId | null })),
          ].map((x) => {
            const on = x.room ? source.kind === "preset" && source.id === x.room : source.kind === "photo" && source.url.endsWith(`${x.id}.webp`);
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => {
                  setSplit(null);
                  if (x.room) setSource({ kind: "preset", id: x.room });
                  else onSample(x.id);
                }}
                className={cn(
                  "group relative block rounded-xl text-start transition",
                  on ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : "ring-1 ring-line hover:ring-line-strong",
                )}
              >
                <span className="block overflow-hidden rounded-xl">
                  <ImageSlot id={x.id} alt={x.name} label={false} sizes="160px" className="aspect-[4/3] w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 rounded-b-xl bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-5 text-2xs font-medium text-white">
                  <span className="truncate">{x.name}</span>
                </span>
                {on && (
                  <span className="absolute end-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-primary-solid text-white ring-2 ring-surface">
                    <Icon icon={Tick02Icon} size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
          </div>
        </div>

        <div className="mt-auto hidden flex-col gap-2 lg:flex">
          <PanelTitle icon={Layers01Icon}>سطوح شناسایی‌شده</PanelTitle>
          {(["wall", "floor"] as const).map((s) => (
            <SurfaceRow key={s} surface={s} active={surface === s} product={applied[s]} ready={phase === "ready"} onClick={() => choose(s)} onClear={() => setApplied((a) => ({ ...a, [s]: null }))} />
          ))}
        </div>
      </aside>

      {/* ─────────── Canvas ─────────── */}
      <section className="relative order-1 flex min-h-[460px] flex-col overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-surface to-surface-2 lg:order-2">
        <div className="absolute inset-0 bg-grid opacity-70" />

        {/* top toolbar */}
        <div className="relative z-10 flex items-center justify-between gap-2 p-3">
          <div className="glass flex items-center gap-2 whitespace-nowrap rounded-lg border border-line px-3 py-2 text-xs font-medium shadow-sm">
            <AnimatePresence mode="wait" initial={false}>
              {working ? (
                <motion.span key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-primary">
                  <Icon icon={ScanIcon} size={16} className="animate-pulse" />
                  در حال تشخیص سطوح…
                </motion.span>
              ) : (
                <motion.span key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <Icon icon={CheckmarkCircle02Icon} size={16} className="text-success" />
                  سطوح آماده‌اند
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="glass flex items-center gap-0.5 rounded-full border border-line p-1 shadow-sm">
            <ToolButton label="مقایسه قبل و بعد (خط کشویی)" active={split != null} onClick={() => setSplit((v) => (v == null ? 50 : null))}>
              <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <rect x="2.5" y="3.5" width="15" height="13" rx="2.5" />
                <path d="M10 1.5v17" />
                <path d="M13 8.5 14.5 10 13 11.5M7 8.5 5.5 10 7 11.5" />
              </svg>
            </ToolButton>
            <ToolButton label="نمای واقعی، بدون افکت" active={clean} onClick={() => setClean((c) => !c)}>
              <Icon icon={Image01Icon} size={18} />
            </ToolButton>
            <ToolButton label="نمایش ماسک‌ها" active={masks && !clean} onClick={() => { setMasks((m) => !m); setClean(false); }}>
              <Icon icon={Layers01Icon} size={18} />
            </ToolButton>
            <ToolButton
              label="نگه دار برای مقایسه"
              active={comparing}
              onPointerDown={() => setComparing(true)}
              onPointerUp={() => setComparing(false)}
              onPointerLeave={() => setComparing(false)}
            >
              <Icon icon={ViewIcon} size={18} />
            </ToolButton>
            <ToolButton label="بازنشانی" onClick={() => setApplied({ wall: null, floor: null })}>
              <Icon icon={RefreshIcon} size={18} />
            </ToolButton>
            <ToolButton label="اشتراک‌گذاری" onClick={share}>
              <Icon icon={Share08Icon} size={18} />
            </ToolButton>
            <DownloadMenu enabled={source.kind === "photo" && phase === "ready"} onPick={download} />
          </div>
        </div>

        {/* stage */}
        <div className="relative flex-1">
          {source.kind === "preset" ? (
            <div className="absolute inset-3 overflow-hidden rounded-2xl">
              <PhotoRoom
                room={source.id}
                wall={finish(shownWall)}
                floor={finish(shownFloor)}
                masks={masks && !clean}
                scanning={phase === "scanning"}
                selected={phase === "ready" && hint && !clean ? surface : null}
                onSelect={phase === "ready" ? choose : undefined}
                labels={phase === "ready" && !clean}
                maxSide={1400}
                onLoad={setLoadedRoom}
                split={phase === "ready" ? split : null}
                onSplit={setSplit}
              />
            </div>
          ) : (
            <PhotoStage
              url={source.url}
              maskUrl={source.mask}
              split={split}
              onSplit={setSplit}
              wall={applied.wall}
              floor={applied.floor}
              comparing={comparing}
              showMasks={masks && !clean}
              surface={surface}
              onSelect={choose}
              onReady={() => setPhase("ready")}
              baseRef={baseRef}
              resultRef={resultRef}
            />
          )}

          <AnimatePresence>
            {comparing && (
              <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-1/2 top-2 -translate-x-1/2 rounded-lg bg-primary-solid px-3 py-1.5 text-xs font-medium text-white">
                نمای اصلی اتاق
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* bottom: surface switcher */}
        <div className="relative z-10 flex items-center justify-center p-3">
          <div className="glass flex rounded-2xl border border-line p-1 shadow-md">
            {(["wall", "floor"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => choose(s)}
                className={cn("relative flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-medium transition-colors", surface === s ? "text-white" : "text-muted hover:text-fg")}
              >
                {surface === s && <motion.span layoutId="surface-pill" className={cn("absolute inset-0 rounded-xl", s === "wall" ? "bg-primary-solid" : "bg-accent-solid")} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", surface === s ? "bg-white" : s === "wall" ? "bg-primary" : "bg-accent")} />
                  {s === "wall" ? "دیوار" : "کف"}
                  {applied[s] && <span className="size-4 rounded-[5px] ring-1 ring-white/50" style={textureStyle(applied[s]!.texture, 16)} />}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────── Products panel ─────────── */}
      <aside className="order-2 flex max-h-[640px] flex-col overflow-hidden rounded-3xl panel lg:order-3 lg:max-h-none">
        <ProductPicker surface={surface} applied={applied[surface]} onPick={apply} disabled={phase !== "ready"} />
        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5">
          <p className="flex min-w-0 flex-col" title="قیمت هر واحد؛ مقدار دقیق در صفحه محصول محاسبه می‌شود.">
            <span className="truncate text-xs text-muted">جمع قیمت واحد</span>
            <span className="whitespace-nowrap text-sm font-extrabold">{total ? toman(total) : "—"}</span>
          </p>
          <Button
            size="md"
            disabled={!total}
            className="shrink-0"
            onClick={() => {
              (["wall", "floor"] as const).forEach((s) => applied[s] && addToCart(applied[s]!.id, 1, applied[s]!.name));
            }}
          >
            <Icon icon={ShoppingBag01Icon} size={16} />
            افزودن به سبد
          </Button>
        </div>
      </aside>
    </div>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function PanelTitle({ icon, children }: { icon: Parameters<typeof Icon>[0]["icon"]; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-sm font-semibold">
      <Icon icon={icon} size={17} className="text-muted" />
      {children}
    </h2>
  );
}

function ToolButton({ label, active, children, className, ...rest }: { label: string; active?: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn("grid size-9 place-items-center rounded-full transition-colors", active ? "bg-primary-solid text-white" : "text-muted hover:bg-surface-2 hover:text-fg", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

/** The visitor's own room: choose a photo (or drop one here), or take one now. */
function UploadBox({ onFile }: { onFile: (f: File) => void }) {
  const [over, setOver] = useState(false);
  const [camera, setCamera] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const shot = useRef<HTMLInputElement>(null);
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // so the same photo can be chosen again
    if (f) onFile(f);
  };
  // phones have a better camera app than a web page can offer
  const takePhoto = () => (matchMedia("(pointer: coarse)").matches ? shot.current?.click() : setCamera(true));
  const tile = "group flex h-16 flex-col items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border text-xs font-semibold transition-colors";
  const icon = "text-primary transition-transform duration-200 group-hover:-translate-y-0.5";

  return (
    <div
      className="flex flex-col gap-2"
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => file.current?.click()} className={cn(tile, over ? "border-primary bg-primary-soft" : "border-line bg-surface-2 hover:border-line-strong")}>
          <Icon icon={Upload01Icon} size={20} className={icon} />
          {over ? "همین‌جا رها کن" : "آپلود عکس"}
        </button>
        <button type="button" onClick={takePhoto} className={cn(tile, "border-line bg-surface-2 hover:border-line-strong")}>
          <Icon icon={Camera01Icon} size={20} className={icon} />
          گرفتن عکس
        </button>
      </div>
      <p className="text-center text-xs text-muted">JPG یا PNG تا ۱۲ مگابایت</p>
      <input ref={file} type="file" accept="image/*" hidden onChange={onChange} />
      <input ref={shot} type="file" accept="image/*" capture="environment" hidden onChange={onChange} />
      {camera && <CameraDialog onShot={onFile} onClose={() => setCamera(false)} />}
    </div>
  );
}

function SurfaceRow({ surface, active, product, ready, onClick, onClear }: { surface: Surface; active: boolean; product: Product | null; ready: boolean; onClick: () => void; onClear: () => void }) {
  const wall = surface === "wall";
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
      className={cn("flex items-center gap-3 rounded-2xl border p-2.5 transition", active ? (wall ? "border-primary bg-primary-soft" : "border-accent bg-accent-soft") : "border-line hover:bg-surface-2")}
    >
      <span className="size-10 shrink-0 rounded-xl ring-1 ring-line" style={product ? textureStyle(product.texture, 30) : { background: wall ? "var(--primary-soft)" : "var(--accent-soft)" }} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 text-xs font-semibold">
          <span className={cn("size-1.5 rounded-full", wall ? "bg-primary" : "bg-accent")} />
          {wall ? "دیوار" : "کف"}
          {ready && <span className="font-normal text-subtle">· دقت {wall ? "۹۷٪" : "۹۵٪"}</span>}
        </span>
        <span className="truncate text-xs text-muted">{product ? product.name : "بدون تغییر"}</span>
      </div>
      {product && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          aria-label="حذف"
          className="grid size-7 place-items-center rounded-lg text-subtle hover:bg-surface hover:text-danger"
        >
          <Icon icon={Delete02Icon} size={15} />
        </button>
      )}
    </div>
  );
}

function ProductPicker({ surface, applied, onPick, disabled }: { surface: Surface; applied: Product | null; onPick: (p: Product) => void; disabled: boolean }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [store, setStore] = useState("all");

  const cats = categories.filter((c) => c.surface.includes(surface));
  const list = useMemo(
    () =>
      products.filter((p) => {
        const st = getStore(p.store)!;
        return (
          p.surface.includes(surface) &&
          st.plan !== "starter" && // only stores with the AI feature in their plan
          (cat === "all" || p.category === cat) &&
          (store === "all" || p.store === store) &&
          (!q || (p.name + st.name).includes(q.trim()))
        );
      }),
    [surface, cat, store, q],
  );

  useEffect(() => setCat("all"), [surface]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-2.5 border-b border-line p-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <span className={cn("size-2 rounded-full", surface === "wall" ? "bg-primary" : "bg-accent")} />
            محصولات {surface === "wall" ? "دیوار" : "کف"}
          </h2>
          <span className="text-xs text-subtle">{fa(list.length)} مورد</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <Icon icon={Search01Icon} size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="جستجو…"
              className="h-10 w-full rounded-xl border border-line bg-surface-2 ps-9 pe-3 text-sm transition-colors placeholder:text-subtle focus:border-primary focus:bg-surface"
            />
          </div>
          <Select
            size="sm"
            value={store}
            onChange={setStore}
            label="فروشگاه"
            options={[
              { value: "all", label: "فروشگاه‌ها" },
              ...stores
                .filter((s) => s.plan !== "starter")
                .map((s) => ({ value: s.slug, label: s.name, icon: <StoreAvatar store={s} size={20} /> })),
            ]}
          />
        </div>
        <ScrollTabs small wheel label="دسته‌بندی" value={cat} onChange={setCat} tabs={[{ id: "all", name: "همه" }, ...cats.map((c) => ({ id: c.slug as string, name: c.name }))]} />
      </div>

      <div className="scroll-thin flex-1 overflow-y-auto p-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p) => {
            const st = getStore(p.store)!;
            const on = applied?.id === p.id;
            return (
              <motion.button
                layout
                key={p.id}
                type="button"
                disabled={disabled}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onClick={() => onPick(p)}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-2xl px-2 py-1.5 text-start transition-colors disabled:opacity-50",
                  on ? (surface === "wall" ? "bg-primary-soft ring-1 ring-primary/30" : "bg-accent-soft ring-1 ring-accent/30") : "hover:bg-surface-2",
                )}
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-line">
                  <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-110" style={textureStyle(p.texture, 40)} />
                  {on && (
                    <span className="absolute inset-0 grid place-items-center bg-black/30 text-white">
                      <Icon icon={CheckmarkCircle02Icon} size={20} />
                    </span>
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-semibold">{p.name}</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted">
                    <StoreAvatar store={st} size={16} />
                    <span className="truncate">{st.name}</span>
                  </span>
                  <span className="truncate text-xs font-bold">
                    {toman(p.price)} <span className="font-normal text-subtle">/ {p.unit}</span>
                  </span>
                </span>
                <Link
                  href={`/products/${p.id}`}
                  onClick={(e) => e.stopPropagation()}
                  aria-label="جزئیات"
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-subtle opacity-0 transition-opacity hover:bg-surface hover:text-fg group-hover:opacity-100"
                >
                  <Icon icon={ArrowLeft01Icon} size={16} />
                </Link>
              </motion.button>
            );
          })}
        </AnimatePresence>
        {!list.length && <EmptyState kind="search" title="محصولی پیدا نشد" desc="عبارت یا فیلتر دیگری امتحان کن." className="py-8" />}
      </div>
    </div>
  );
}

function DownloadMenu({ enabled, onPick }: { enabled: boolean; onPick: (f: ExportFormat) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const items: { f: ExportFormat; l: string; d: string }[] = [
    { f: "png", l: "PNG", d: "بدون افت کیفیت" },
    { f: "jpeg", l: "JPG", d: "حجم کم، مناسب پیام‌رسان" },
    { f: "webp", l: "WEBP", d: "کم‌حجم‌ترین، مناسب وب" },
    { f: "compare", l: "قبل و بعد", d: "دو تصویر کنار هم · PNG" },
  ];
  return (
    <div ref={ref} className="relative">
      <ToolButton label={enabled ? "دانلود تصویر" : "دانلود (فقط برای عکس واقعی)"} active={open} onClick={() => (enabled ? setOpen((o) => !o) : onPick("png"))} className={cn(!enabled && "opacity-50")}>
        <Icon icon={Download01Icon} size={18} />
      </ToolButton>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute end-0 top-11 z-30 flex w-56 flex-col gap-0.5 rounded-2xl popover p-1.5"
          >
            <span className="px-2.5 pb-1 pt-1.5 text-xs font-medium text-subtle">دانلود نتیجه</span>
            {items.map((x) => (
              <button
                key={x.f}
                type="button"
                onClick={() => {
                  onPick(x.f);
                  setOpen(false);
                }}
                className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-start transition-colors hover:bg-surface-2"
              >
                <span className="flex flex-col">
                  <span className="text-sm font-semibold">{x.l}</span>
                  <span className="text-xs text-muted">{x.d}</span>
                </span>
                <Icon icon={Download01Icon} size={16} className="text-subtle" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
