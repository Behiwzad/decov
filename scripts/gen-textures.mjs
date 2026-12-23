// Draws every product texture once: public/textures/<id>.webp. Existing files are kept; pass --force to redraw.
import { existsSync, mkdirSync } from "node:fs";
import sharp from "sharp";
import { products } from "../src/lib/data.ts";
import { textureId } from "../src/lib/texture-id.ts";
import { textureSvg } from "../src/lib/texture-svg.ts";

const out = new URL("../public/textures/", import.meta.url);
const width = { paint: 200, carpet: 240, concrete: 480, marble: 480, wood: 800, tile: 480, wallpaper: 480 };
const force = process.argv.includes("--force");
mkdirSync(out, { recursive: true });

const textures = new Map(products.map((p) => [textureId(p.texture), p.texture]));
let drawn = 0;
for (const [id, t] of textures) {
  const file = new URL(`${id}.webp`, out);
  if (existsSync(file) && !force) continue;
  const svg = textureSvg(t);
  const w = Number(/width='([\d.]+)'/.exec(svg)[1]);
  await sharp(Buffer.from(svg), { density: (72 * width[t.kind]) / w })
    .webp({ quality: 82, alphaQuality: 60 })
    .toFile(decodeURIComponent(file.pathname).replace(/^\/(?=[A-Za-z]:)/, ""));
  drawn++;
}
console.log(`textures: ${textures.size} in use, ${drawn} drawn`);
