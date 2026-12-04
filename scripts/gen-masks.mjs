/**
 * Precompute wall/floor masks for the visualizer's sample photos.
 *
 *   npm run masks            # only photos without a mask yet
 *   npm run masks -- --force # redo all
 *
 * Reads public/images/room-*.webp and sample-room-*.webp, runs SegFormer-B2
 * (ADE20K) locally and writes public/masks/<id>.png (R = wall, G = floor).
 * With a mask on disk the visualizer shows a photo instantly instead of
 * running the model in the browser.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { env, pipeline, RawImage } from "@huggingface/transformers";

const ROOT = resolve(import.meta.dirname, "..");
const IMAGES = join(ROOT, "public/images");
const MASKS = join(ROOT, "public/masks");
const MODEL = "Xenova/segformer-b2-finetuned-ade-512-512";
const CACHE = join(ROOT, ".cache/models");
const force = process.argv.includes("--force");

// fetch the model with curl (more reliable than Node's fetch on some networks)
const files = ["config.json", "preprocessor_config.json", "onnx/model_quantized.onnx"];
for (const f of files) {
  const out = join(CACHE, MODEL, f);
  if (existsSync(out)) continue;
  mkdirSync(join(out, ".."), { recursive: true });
  console.log("downloading", f);
  execFileSync("curl", ["-sSfL", "--max-time", "600", "-o", out, `https://huggingface.co/${MODEL}/resolve/main/${f}`], { stdio: "inherit" });
}
env.allowRemoteModels = false;
env.localModelPath = CACHE + "/";

mkdirSync(MASKS, { recursive: true });
const ids = readdirSync(IMAGES)
  .filter((f) => /^(room-|sample-room-).+\.webp$/.test(f))
  .map((f) => f.replace(/\.webp$/, ""))
  .filter((id) => force || !existsSync(join(MASKS, `${id}.png`)));

if (!ids.length) {
  console.log("all masks are up to date");
  process.exit(0);
}

const seg = await pipeline("image-segmentation", MODEL, { dtype: "q8" });
for (const id of ids) {
  const img = await RawImage.read(join(IMAGES, `${id}.webp`));
  const out = await seg(img);
  const { width: W, height: H } = img;
  const data = new Uint8ClampedArray(W * H * 3);
  const paint = (label, ch) =>
    out
      .filter((o) => o.label === label)
      .forEach(({ mask }) => {
        for (let i = 0; i < W * H; i++) if (mask.data[i * mask.channels] > 127) data[i * 3 + ch] = 255;
      });
  paint("wall", 0);
  paint("floor", 1);
  await new RawImage(data, W, H, 3).save(join(MASKS, `${id}.png`));
  console.log("✓", id, `(${out.map((o) => o.label).join(", ")})`);
}
