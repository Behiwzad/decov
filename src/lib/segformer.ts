/**
 * Real wall / floor segmentation in the browser.
 *
 * SegFormer-B2 (ADE20K, 150 classes) runs through Transformers.js on
 * WebAssembly. The library is loaded from a CDN at runtime, so it stays out
 * of the Next bundle; the model (~29 MB, 8-bit) is cached by the browser
 * after the first run.
 *
 * Note: SegFormer weights are licensed for non-commercial use by NVIDIA.
 * Swap MODEL for a commercially licensed checkpoint before launch.
 */

const CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm";
export const MODEL = "Xenova/segformer-b2-finetuned-ade-512-512";

const WALL = new Set(["wall"]);
const FLOOR = new Set(["floor"]);

export type SegProgress = { stage: "download"; pct: number } | { stage: "infer" };
export type RoomMasks = { wall: Uint8ClampedArray | null; floor: Uint8ClampedArray | null; width: number; height: number };

/* eslint-disable @typescript-eslint/no-explicit-any */
type Lib = { pipeline: (...a: any[]) => Promise<any>; RawImage: any };

// a real dynamic import that the bundler leaves alone
const importUrl = new Function("u", "return import(u)") as (u: string) => Promise<Lib>;

let loading: Promise<{ lib: Lib; pipe: any }> | null = null;
let listener: ((p: SegProgress) => void) | null = null;

function load() {
  if (!loading) {
    loading = (async () => {
      const lib = await importUrl(CDN);
      const files = new Map<string, [number, number]>();
      const pipe = await lib.pipeline("image-segmentation", MODEL, {
        dtype: "q8",
        progress_callback: (e: any) => {
          if (e.status !== "progress" || !e.file || !e.total) return;
          files.set(e.file, [e.loaded, e.total]);
          let l = 0;
          let t = 0;
          files.forEach(([a, b]) => ((l += a), (t += b)));
          listener?.({ stage: "download", pct: Math.round((l / t) * 100) });
        },
      });
      return { lib, pipe };
    })();
    loading.catch(() => (loading = null));
  }
  return loading;
}

/** Segments the room drawn on `canvas`; masks are 0..255 per pixel at the canvas size. */
export async function segmentRoom(canvas: HTMLCanvasElement, onProgress?: (p: SegProgress) => void): Promise<RoomMasks> {
  listener = onProgress ?? null;
  const { lib, pipe } = await load();
  onProgress?.({ stage: "infer" });
  const W = canvas.width;
  const H = canvas.height;
  // the model works at 512px; a small input keeps pre/post-processing fast
  const k = Math.min(1, 640 / Math.max(W, H));
  const small = document.createElement("canvas");
  small.width = Math.round(W * k);
  small.height = Math.round(H * k);
  small.getContext("2d")!.drawImage(canvas, 0, 0, small.width, small.height);
  const out: { label: string; mask: { data: Uint8ClampedArray; width: number; height: number; channels: number } }[] = await pipe(lib.RawImage.fromCanvas(small));

  const pick = (labels: Set<string>) => {
    const parts = out.filter((o) => labels.has(o.label));
    if (!parts.length) return null;
    const m = new Uint8ClampedArray(W * H);
    for (const { mask } of parts) {
      const sx = mask.width / W;
      const sy = mask.height / H;
      const ch = mask.channels ?? 1;
      for (let y = 0; y < H; y++) {
        const row = Math.min(mask.height - 1, Math.floor(y * sy)) * mask.width;
        for (let x = 0; x < W; x++) {
          const v = mask.data[(row + Math.min(mask.width - 1, Math.floor(x * sx))) * ch];
          if (v > 127) m[y * W + x] = 255;
        }
      }
    }
    return m;
  };

  return { wall: pick(WALL), floor: pick(FLOOR), width: W, height: H };
}
