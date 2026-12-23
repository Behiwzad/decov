"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Surface, Texture } from "@/lib/data";
import { MASK_RGB, composite, soften, textureTile, type Layer } from "@/lib/compose";
import { cn } from "@/lib/utils";
import { RoomLoader } from "@/components/visualizer/room-loader";
import { SplitHandle, afterClip } from "@/components/visualizer/split-handle";
import { asset } from "@/lib/asset";

/**
 * Photoreal room preview without 3D: a real photo + a wall/floor mask that
 * SegFormer produced offline (public/masks/room-<id>.png, R = wall, G = floor).
 * Products are painted on a small canvas, so it stays light to load and render.
 */

export type RoomId = "living" | "bedroom" | "kitchen" | "office";
export type Finish = { key: string; texture: Texture; scale?: number };

export const rooms: { id: RoomId; name: string }[] = [
  { id: "living", name: "نشیمن" },
  { id: "bedroom", name: "اتاق خواب" },
  { id: "kitchen", name: "آشپزخانه" },
  { id: "office", name: "اتاق کار" },
];
export const isRoomId = (v: unknown): v is RoomId => rooms.some((r) => r.id === v);

type Loaded = {
  base: HTMLCanvasElement;
  soft: Record<Surface, Uint8ClampedArray>;
  overlay: Record<Surface, string>;
  center: Record<Surface, [number, number]>;
  hard: Record<Surface, Uint8ClampedArray>;
  W: number;
  H: number;
};

const cache = new Map<string, Promise<Loaded>>();

function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

function loadRoom(id: RoomId, maxSide: number) {
  const k = `${id}:${maxSide}`;
  if (!cache.has(k)) {
    cache.set(
      k,
      (async () => {
        const [photo, mask] = await Promise.all([loadImage(asset(`/images/room-${id}.webp`)), loadImage(asset(`/masks/room-${id}.png`))]);
        const s = Math.min(1, maxSide / Math.max(photo.naturalWidth, photo.naturalHeight));
        const W = Math.round(photo.naturalWidth * s);
        const H = Math.round(photo.naturalHeight * s);
        const base = document.createElement("canvas");
        base.width = W;
        base.height = H;
        base.getContext("2d")!.drawImage(photo, 0, 0, W, H);

        const mc = document.createElement("canvas");
        mc.width = W;
        mc.height = H;
        const mctx = mc.getContext("2d", { willReadFrequently: true })!;
        mctx.drawImage(mask, 0, 0, W, H);
        const d = mctx.getImageData(0, 0, W, H).data;
        const hard = { wall: new Uint8ClampedArray(W * H), floor: new Uint8ClampedArray(W * H) };
        const sum = { wall: [0, 0, 0], floor: [0, 0, 0] };
        for (let i = 0; i < W * H; i++) {
          const x = i % W;
          const y = (i / W) | 0;
          if (d[i * 4] > 127) {
            hard.wall[i] = 255;
            sum.wall[0] += x;
            sum.wall[1] += y;
            sum.wall[2]++;
          }
          if (d[i * 4 + 1] > 127) {
            hard.floor[i] = 255;
            sum.floor[0] += x;
            sum.floor[1] += y;
            sum.floor[2]++;
          }
        }
        const tint = (m: Uint8ClampedArray, rgb: [number, number, number]) => {
          const c = document.createElement("canvas");
          c.width = W;
          c.height = H;
          const ctx = c.getContext("2d")!;
          const img = ctx.createImageData(W, H);
          for (let i = 0; i < m.length; i++)
            if (m[i]) {
              img.data[i * 4] = rgb[0];
              img.data[i * 4 + 1] = rgb[1];
              img.data[i * 4 + 2] = rgb[2];
              img.data[i * 4 + 3] = 120;
            }
          ctx.putImageData(img, 0, 0);
          return c.toDataURL("image/png");
        };
        const c = (s: number[]): [number, number] => (s[2] ? [s[0] / s[2] / W, s[1] / s[2] / H] : [0.5, 0.5]);
        return {
          base,
          W,
          H,
          hard,
          soft: { wall: soften(hard.wall, W, H, 1.2), floor: soften(hard.floor, W, H, 1.2) },
          overlay: { wall: tint(hard.wall, MASK_RGB.wall), floor: tint(hard.floor, MASK_RGB.floor) },
          center: { wall: c(sum.wall), floor: c(sum.floor) },
        };
      })(),
    );
    cache.get(k)!.catch(() => cache.delete(k));
  }
  return cache.get(k)!;
}

type Frame = { id: number; url: string };

export function PhotoRoom({
  room,
  wall,
  floor,
  masks,
  scanning,
  selected,
  onSelect,
  labels,
  maxSide = 1100,
  split,
  onSplit,
  onLoad,
  className,
}: {
  room: RoomId;
  wall?: Finish | null;
  floor?: Finish | null;
  masks?: boolean;
  scanning?: boolean;
  selected?: Surface | null;
  onSelect?: (s: Surface) => void;
  labels?: boolean;
  maxSide?: number;
  /** before/after divider position (%), or null for the full result */
  split?: number | null;
  onSplit?: (v: number) => void;
  /** the room has been painted for the first time (or could not be) */
  onLoad?: (room: RoomId) => void;
  className?: string;
}) {
  const [data, setData] = useState<Loaded | null>(null);
  const [loaded, setLoaded] = useState<RoomId | null>(null);
  const finishLoad = () => {
    setLoaded(room);
    onLoad?.(room);
  };
  const [frames, setFrames] = useState<Frame[]>([]);
  const seq = useRef(0);
  const out = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let live = true;
    setData(null);
    setFrames([]);
    loadRoom(room, maxSide).then(
      (d) => live && setData(d),
      () => live && finishLoad(), // keep the plain photo rather than an endless loader
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, maxSide]);

  const wk = wall ? `${wall.key}:${wall.scale ?? 120}` : "";
  const fk = floor ? `${floor.key}:${floor.scale ?? 120}` : "";

  // re-paint when the products change; each paint wipes in over the last one
  useEffect(() => {
    if (!data) return;
    const id = ++seq.current;
    let live = true;
    (async () => {
      const layers: Layer[] = [];
      if (wall) layers.push({ mask: data.soft.wall, tile: await textureTile(wall.key, wall.texture, wall.scale ?? 120) });
      if (floor) layers.push({ mask: data.soft.floor, tile: await textureTile(floor.key, floor.texture, floor.scale ?? 120), floor: true });
      if (!live || id !== seq.current) return;
      out.current ??= document.createElement("canvas");
      composite(data.base, out.current, layers);
      out.current.toBlob(
        (b) => {
          if (!b || !live || id !== seq.current) return;
          const url = URL.createObjectURL(b);
          setFrames((f) => [...f.slice(-1), { id, url }]);
          finishLoad();
        },
        "image/jpeg",
        0.9,
      );
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, wk, fk]);

  // free old frames
  useEffect(() => {
    const t = setTimeout(() => {
      setFrames((f) => {
        if (f.length < 2) return f;
        f.slice(0, -1).forEach((x) => URL.revokeObjectURL(x.url));
        return f.slice(-1);
      });
    }, 1200);
    return () => clearTimeout(t);
  }, [frames]);

  const pick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!data || !onSelect) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * data.W);
    const y = Math.floor(((e.clientY - r.top) / r.height) * data.H);
    const i = y * data.W + x;
    if (data.hard.floor[i]) onSelect("floor");
    else if (data.hard.wall[i]) onSelect("wall");
  };

  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-surface-3 [container-type:size]", className)}>
      {/* a 4:3 plane that covers the box, so masks, labels and clicks share one coordinate space */}
      <div
        onClick={pick}
        className={cn("absolute left-1/2 top-1/2 aspect-[4/3] -translate-x-1/2 -translate-y-1/2", onSelect && "cursor-pointer")}
        style={{ width: "max(100cqw, calc(100cqh * 4 / 3))" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(`/images/room-${room}.webp`)} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0" style={{ clipPath: afterClip(split) }}>
        {frames.map((f, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <motion.img
            key={f.id}
            src={f.url}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            initial={i === 0 && frames.length === 1 && f.id === 1 ? false : { clipPath: "inset(0 0 0 100%)" }}
            animate={{ clipPath: "inset(0 0 0 0%)" }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          />
        ))}
        </div>

        {data &&
          (["wall", "floor"] as const).map((s) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={s}
              src={data.overlay[s]}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
              style={{ opacity: masks || scanning ? 1 : selected === s ? 0.35 : 0 }}
            />
          ))}

        <AnimatePresence>
          {scanning && (
            <motion.div className="pointer-events-none absolute inset-0 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="animate-scan absolute inset-x-0 h-24 -translate-y-full" style={{ background: "linear-gradient(to bottom, transparent, color-mix(in oklab, var(--primary) 35%, transparent))" }}>
                <div className="absolute inset-x-0 bottom-0 h-px bg-white/90" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {split != null && onSplit && <SplitHandle value={split} onChange={onSplit} />}

        {labels &&
          split == null &&
          data &&
          (["wall", "floor"] as const).map((s) => (
            <motion.span
              key={s}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: selected === s ? 1.06 : 1 }}
              className={cn(
                "pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-white ring-2 ring-white/70",
                s === "wall" ? "bg-primary-solid" : "bg-accent-solid",
              )}
              style={{ left: `${data.center[s][0] * 100}%`, top: `${Math.min(0.9, data.center[s][1]) * 100}%` }}
            >
              <span className="size-1.5 rounded-full bg-white" />
              {s === "wall" ? "دیوار" : "کف"}
            </motion.span>
          ))}
      </div>
      <AnimatePresence>
        {loaded !== room && (
          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0 grid place-items-center bg-bg/70 backdrop-blur-md">
            <RoomLoader />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
