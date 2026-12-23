import type { Texture } from "./data";
import { textureStyle } from "./texture";

/**
 * Canvas compositing for photo mode: paints product textures into the
 * segmented wall / floor of a real photo while keeping the photo's light and
 * shadows. The same canvas is what the user downloads.
 */

export const MAX_SIDE = 1600;

/** Draws an image onto a new canvas, capped at MAX_SIDE. */
export function toCanvas(img: HTMLImageElement) {
  const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** Rasterises a polygon (normalised 0..1) to a mask. */
export function polygonMask(poly: [number, number][], W: number, H: number) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.beginPath();
  poly.forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H)));
  ctx.closePath();
  ctx.fill();
  const d = ctx.getImageData(0, 0, W, H).data;
  const m = new Uint8ClampedArray(W * H);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3];
  return m;
}

/** Feathers a hard mask so texture edges blend into the photo. */
export function soften(mask: Uint8ClampedArray, W: number, H: number, px = 1.5) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  for (let i = 0; i < mask.length; i++) img.data[i * 4 + 3] = mask[i];
  ctx.putImageData(img, 0, 0);
  const o = document.createElement("canvas");
  o.width = W;
  o.height = H;
  const octx = o.getContext("2d")!;
  octx.filter = `blur(${px}px)`;
  octx.drawImage(c, 0, 0);
  const d = octx.getImageData(0, 0, W, H).data;
  const out = new Uint8ClampedArray(W * H);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3];
  return out;
}

const tiles = new Map<string, Promise<HTMLCanvasElement>>();

/** One repeat of a product's texture as a canvas. */
export function textureTile(key: string, t: Texture, scale: number) {
  const id = `${key}:${scale}`;
  if (!tiles.has(id)) {
    tiles.set(
      id,
      (async () => {
        const st = textureStyle(t, scale);
        const url = /url\("(.+)"\)/.exec(String(st.backgroundImage))![1];
        const img = new Image();
        img.src = url;
        await img.decode();
        const [ws, hs] = String(st.backgroundSize).split(" ");
        const w = Math.max(1, Math.round(parseFloat(ws)));
        const h = Math.max(1, Math.round(!hs || hs === "auto" ? (w * img.naturalHeight) / img.naturalWidth : parseFloat(hs)));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = String(st.backgroundColor);
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        return c;
      })(),
    );
  }
  return tiles.get(id)!;
}

function patternCanvas(tile: HTMLCanvasElement, W: number, H: number, k: number) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const p = ctx.createPattern(tile, "repeat")!;
  p.setTransform(new DOMMatrix().scale(k));
  ctx.fillStyle = p;
  ctx.fillRect(0, 0, W, H);
  return c;
}

/** Floor texture laid out in perspective: rows shrink and compress toward a horizon above the floor. */
function floorCanvas(tile: HTMLCanvasElement, mask: Uint8ClampedArray, W: number, H: number, k: number) {
  let top = 0;
  for (let y = 0; y < H; y++) {
    let n = 0;
    for (let x = 0; x < W; x += 4) if (mask[y * W + x] > 127) n++;
    if (n > W / 40) {
      top = y;
      break;
    }
  }
  const horizon = top - Math.max(H * 0.12, (H - top) * 0.35);
  const span = H - horizon;
  const SW = W * 4;
  const th = Math.max(1, Math.round(tile.height * k));
  const SH = th * Math.ceil((H * 2) / th);
  const src = patternCanvas(tile, SW, SH, k);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  for (let y = Math.max(0, top - 2); y < H; y++) {
    const r = (y - horizon) / span;
    const sx = Math.max(0.25, r);
    const sw = W / sx;
    const v = (((span * Math.log(r)) % SH) + SH) % SH;
    ctx.drawImage(src, (SW - sw) / 2, Math.min(SH - 1, v), sw, 1, 0, y, W, 1);
  }
  return c;
}

export type Layer = { mask: Uint8ClampedArray; tile: HTMLCanvasElement; floor?: boolean };

/** Paints `layers` over `base` into `out`, shading each texture by the photo's own luminance. */
export function composite(base: HTMLCanvasElement, out: HTMLCanvasElement, layers: Layer[]) {
  const W = base.width;
  const H = base.height;
  out.width = W;
  out.height = H;
  const ctx = out.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(base, 0, 0);
  if (!layers.length) return;
  const img = ctx.getImageData(0, 0, W, H);
  const px = img.data;
  const k = W / 900;

  const lum = new Float32Array(W * H);
  for (let i = 0; i < lum.length; i++) lum[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];

  for (const { mask, tile, floor } of layers) {
    const tex = (floor ? floorCanvas(tile, mask, W, H, k * 0.9) : patternCanvas(tile, W, H, k)).getContext("2d")!.getImageData(0, 0, W, H).data;
    let sum = 0;
    let n = 0;
    for (let i = 0; i < mask.length; i++)
      if (mask[i] > 127) {
        sum += lum[i];
        n++;
      }
    const mean = n ? sum / n : 128;
    for (let i = 0; i < mask.length; i++) {
      const a = mask[i] / 255;
      if (!a) continue;
      // keep the photo's shadows and highlights on the new material
      const s = Math.min(1.45, Math.max(0.35, lum[i] / mean)) ** 0.85;
      const j = i * 4;
      px[j] = tex[j] * s * a + px[j] * (1 - a);
      px[j + 1] = tex[j + 1] * s * a + px[j + 1] * (1 - a);
      px[j + 2] = tex[j + 2] * s * a + px[j + 2] * (1 - a);
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Mask tints, the same pair as the wall and floor labels: brand-500 and violet-500. */
export const MASK_RGB: Record<"wall" | "floor", [number, number, number]> = { wall: [208, 40, 250], floor: [124, 92, 255] };

/** Tinted overlay showing what the model detected. */
export function maskOverlay(out: HTMLCanvasElement, masks: { mask: Uint8ClampedArray; rgb: [number, number, number] }[], W: number, H: number) {
  out.width = W;
  out.height = H;
  const ctx = out.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  for (const { mask, rgb } of masks)
    for (let i = 0; i < mask.length; i++)
      if (mask[i] > 127) {
        img.data[i * 4] = rgb[0];
        img.data[i * 4 + 1] = rgb[1];
        img.data[i * 4 + 2] = rgb[2];
        img.data[i * 4 + 3] = 110;
      }
  ctx.putImageData(img, 0, 0);
}

export type ExportFormat = "png" | "jpeg" | "webp" | "compare";

/** Saves the result. "compare" puts the original and the result side by side. */
export function exportImage(result: HTMLCanvasElement, base: HTMLCanvasElement, format: ExportFormat) {
  const W = result.width;
  const H = result.height;
  const font = getComputedStyle(document.body).fontFamily;
  let c = document.createElement("canvas");

  if (format === "compare") {
    const gap = Math.round(W * 0.02);
    c.width = W * 2 + gap;
    c.height = H;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    // RTL reading order: "before" on the right
    ctx.drawImage(base, W + gap, 0);
    ctx.drawImage(result, 0, 0);
    const tag = (text: string, x: number) => {
      const f = Math.round(H * 0.035);
      ctx.font = `700 ${f}px ${font}`;
      ctx.direction = "rtl";
      const w = ctx.measureText(text).width + f * 1.4;
      ctx.fillStyle = "rgba(11,13,18,.72)";
      ctx.beginPath();
      ctx.roundRect(x + W - w - f, f, w, f * 1.9, f);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + W - f * 1.7, f * 1.95);
    };
    tag("قبل", W + gap);
    tag("بعد · دکووی", 0);
  } else {
    c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    c.getContext("2d")!.drawImage(result, 0, 0);
  }

  // small watermark
  const ctx = c.getContext("2d")!;
  const f = Math.max(12, Math.round(H * 0.022));
  ctx.font = `600 ${f}px ${font}`;
  ctx.direction = "ltr";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = f / 2;
  ctx.fillText("decov.ir", f, c.height - f);

  const mime = format === "compare" ? "image/png" : `image/${format}`;
  const ext = format === "compare" ? "png" : format === "jpeg" ? "jpg" : format;
  c.toBlob(
    (b) => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `decov-room${format === "compare" ? "-before-after" : ""}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
    mime,
    0.92,
  );
}
