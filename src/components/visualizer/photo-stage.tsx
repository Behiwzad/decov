"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Product, Surface } from "@/lib/data";
import { composite, MASK_RGB, maskOverlay, polygonMask, soften, textureTile, toCanvas, type Layer } from "@/lib/compose";
import { segmentRoom, type RoomMasks } from "@/lib/segformer";
import { MOCK_MASKS } from "@/lib/segment-mock";
import { cn, fa } from "@/lib/utils";
import { SplitHandle, afterClip } from "./split-handle";
import { Icon, CheckmarkCircle02Icon, InformationCircleIcon, AiMagicIcon } from "@/components/ui/icon";

export type Engine = "segformer" | "precomputed" | "mock";

// masks already computed this session, per photo url — picking the same photo again is instant
const memo = new Map<string, { masks: RoomMasks; engine: Engine; note?: string }>();

/** Reads a precomputed mask PNG (R = wall, G = floor) at the canvas size. */
async function loadMaskPng(url: string, W: number, H: number): Promise<RoomMasks> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  const wall = new Uint8ClampedArray(W * H);
  const floor = new Uint8ClampedArray(W * H);
  for (let i = 0; i < W * H; i++) {
    if (d[i * 4] > 127) wall[i] = 255;
    if (d[i * 4 + 1] > 127) floor[i] = 255;
  }
  return { wall, floor, width: W, height: H };
}

type Status =
  | { s: "loading" }
  | { s: "download"; pct: number }
  | { s: "infer" }
  | { s: "ready"; engine: Engine; note?: string }
  | { s: "error"; msg: string };

const STEPS = ["بارگذاری تصویر", "دانلود مدل SegFormer", "تفکیک دیوار و کف", "ساخت ماسک‌ها"];

/**
 * A real photo of the user's room: segmented by SegFormer in the browser
 * (mock polygons as a fallback) and re-painted on a canvas, which is also
 * what gets downloaded.
 */
export function PhotoStage({
  url,
  maskUrl,
  split,
  onSplit,
  wall,
  floor,
  comparing,
  showMasks,
  surface,
  onSelect,
  onReady,
  baseRef,
  resultRef,
}: {
  url: string;
  /** precomputed mask (public/masks/<id>.png); the live model runs only when it is missing */
  maskUrl?: string;
  split?: number | null;
  onSplit?: (v: number) => void;
  wall: Product | null;
  floor: Product | null;
  comparing: boolean;
  showMasks: boolean;
  surface: Surface;
  onSelect: (s: Surface) => void;
  onReady: (ok: boolean) => void;
  baseRef: RefObject<HTMLCanvasElement | null>;
  resultRef: RefObject<HTMLCanvasElement | null>;
}) {
  const [status, setStatus] = useState<Status>({ s: "loading" });
  const [masks, setMasks] = useState<RoomMasks | null>(null);
  const soft = useRef<{ wall: Uint8ClampedArray | null; floor: Uint8ClampedArray | null }>({ wall: null, floor: null });
  const overlay = useRef<HTMLCanvasElement>(null);
  const shown = useRef<HTMLCanvasElement>(null);
  const run = useRef(0);
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  });

  // 1) load + segment
  useEffect(() => {
    let dead = false;
    setMasks(null);
    setStatus({ s: "loading" });
    (async () => {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (dead) return;
      const base = toCanvas(img);
      baseRef.current = base;
      const W = base.width;
      const H = base.height;

      let m: RoomMasks | null = null;
      let engine: Engine = "segformer";
      let note: string | undefined;
      const hit = memo.get(url);
      if (hit && hit.masks.width === W) ({ masks: m, engine, note } = hit);
      // 1) a mask computed ahead of time (instant)
      if (!m && maskUrl) {
        try {
          m = await loadMaskPng(maskUrl, W, H);
          engine = "precomputed";
        } catch {
          /* none yet: run the model */
        }
      }
      // 2) the live model in the browser, 3) the demo endpoint as a last resort
      if (!m) {
        try {
          m = await segmentRoom(base, (p) => !dead && setStatus(p.stage === "download" ? { s: "download", pct: p.pct } : { s: "infer" }));
          if (!m.wall && !m.floor) note = "مدل دیوار یا کفی در این عکس پیدا نکرد.";
        } catch (e) {
          console.warn("[segformer]", e);
          engine = "mock";
          note = "مدل در دسترس نبود؛ ماسک‌ها تقریبی‌اند.";
          // works on static hosting too: no server round-trip
          const get = (l: Surface) => MOCK_MASKS.find((x) => x.label === l);
          m = { wall: get("wall") ? polygonMask(get("wall")!.polygon, W, H) : null, floor: get("floor") ? polygonMask(get("floor")!.polygon, W, H) : null, width: W, height: H };
        }
      }
      memo.set(url, { masks: m, engine, note });
      if (dead) return;
      soft.current = { wall: m.wall && soften(m.wall, W, H), floor: m.floor && soften(m.floor, W, H) };
      setMasks(m);
      setStatus({ s: "ready", engine, note });
      ready.current(true);
    })().catch((e) => {
      if (dead) return;
      console.error(e);
      setStatus({ s: "error", msg: "خواندن این تصویر ممکن نشد." });
      ready.current(false);
    });
    return () => {
      dead = true;
    };
  }, [url, maskUrl, baseRef]);

  // 2) paint products
  useEffect(() => {
    const base = baseRef.current;
    const out = resultRef.current;
    if (!masks || !base || !out) return;
    const id = ++run.current;
    (async () => {
      const layers: Layer[] = [];
      if (wall && soft.current.wall) layers.push({ mask: soft.current.wall, tile: await textureTile(wall.id, wall.texture, wall.scale ?? 120) });
      if (floor && soft.current.floor) layers.push({ mask: soft.current.floor, tile: await textureTile(floor.id, floor.texture, floor.scale ?? 120), floor: true });
      if (id !== run.current) return;
      composite(base, out, layers);
      const s = shown.current!;
      s.width = out.width;
      s.height = out.height;
      s.getContext("2d")!.drawImage(out, 0, 0);
    })();
  }, [masks, wall, floor, baseRef, resultRef]);

  // 3) mask overlay
  useEffect(() => {
    if (!masks || !overlay.current) return;
    const list: { mask: Uint8ClampedArray; rgb: [number, number, number] }[] = [];
    if (masks.wall) list.push({ mask: masks.wall, rgb: MASK_RGB.wall });
    if (masks.floor) list.push({ mask: masks.floor, rgb: MASK_RGB.floor });
    maskOverlay(overlay.current, list, masks.width, masks.height);
  }, [masks]);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!masks) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * masks.width);
    const y = Math.floor(((e.clientY - r.top) / r.height) * masks.height);
    const i = y * masks.width + x;
    if (masks.floor?.[i]) onSelect("floor");
    else if (masks.wall?.[i]) onSelect("wall");
  };

  const busy = status.s !== "ready" && status.s !== "error";
  const step = status.s === "loading" ? 0 : status.s === "download" ? 1 : status.s === "infer" ? 2 : 4;
  const missing = masks && !masks[surface];

  return (
    <div className="absolute inset-0 grid place-items-center p-4">
      <div className="relative max-h-full overflow-hidden rounded-2xl bg-surface-3 shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="اتاق شما" className={cn("block max-h-[min(62vh,640px)] w-auto max-w-full", masks && "invisible")} />
        <canvas
          ref={shown}
          onClick={pick}
          style={{ clipPath: afterClip(split) }}
          className={cn("absolute inset-0 h-full w-full cursor-pointer transition-opacity duration-300", (!masks || comparing) && "opacity-0")}
        />
        {masks && split != null && onSplit && <SplitHandle value={split} onChange={onSplit} />}
        <canvas ref={resultRef} className="hidden" />
        <canvas ref={overlay} className={cn("pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300", showMasks || busy ? "opacity-100" : "opacity-0")} />
        {/* original under the result for hold-to-compare */}
        {masks && comparing && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="absolute inset-0 h-full w-full" />
        )}

        <AnimatePresence>
          {busy && (
            <motion.div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="animate-scan absolute inset-x-0 h-20 -translate-y-1/2" style={{ background: "linear-gradient(to bottom, transparent, color-mix(in oklab, var(--primary) 45%, transparent))" }}>
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary shadow-[0_0_24px_4px_var(--primary)]" />
              </div>
              <div className="absolute bottom-4 start-4 flex min-w-56 flex-col gap-1.5 rounded-2xl bg-black/65 p-3 text-xs text-white backdrop-blur-md">
                {STEPS.map((s, i) => (
                  <span key={s} className={cn("flex items-center gap-2 transition-opacity", i > step && "opacity-40")}>
                    {i < step ? (
                      <Icon icon={CheckmarkCircle02Icon} size={14} className="text-success" />
                    ) : i === step ? (
                      <span className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <span className="size-3.5 rounded-full border border-white/30" />
                    )}
                    {s}
                    {i === 1 && status.s === "download" && <span className="ms-auto font-mono text-white/70">{fa(status.pct)}٪</span>}
                  </span>
                ))}
                {status.s === "download" && (
                  <span className="mt-1 h-1 overflow-hidden rounded-full bg-white/15">
                    <span className="block h-full rounded-full bg-primary transition-[width]" style={{ width: `${status.pct}%` }} />
                  </span>
                )}
                <span className="mt-1 text-2xs text-white/55">فقط بار اول (~۲۹ مگابایت)؛ پردازش روی دستگاه خودت انجام می‌شود.</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {(status.s === "ready" || status.s === "error") && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "glass absolute bottom-3 left-1/2 flex max-w-[92%] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs shadow-sm",
            status.s === "error" || (status.s === "ready" && status.engine === "mock") ? "border-warning/40 text-fg" : "border-line text-muted",
          )}
        >
          <Icon icon={status.s === "ready" && status.engine !== "mock" ? AiMagicIcon : InformationCircleIcon} size={14} className={status.s === "ready" && status.engine !== "mock" ? "text-primary" : "text-warning"} />
          {status.s === "error"
            ? status.msg
            : missing
              ? `${surface === "wall" ? "دیواری" : "کفی"} در این عکس تشخیص داده نشد.`
              : (status.note ?? (status.engine === "precomputed" ? "ماسک از پیش پردازش‌شده · روی دیوار یا کف کلیک کن" : "SegFormer-B2 · پردازش در مرورگر · روی دیوار یا کف کلیک کن"))}
        </motion.div>
      )}
    </div>
  );
}
