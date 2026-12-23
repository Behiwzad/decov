import type { CSSProperties } from "react";
import { asset } from "./asset";
import type { Texture } from "./data";
import { textureId } from "./texture-id";

/**
 * Tileable material textures, drawn once by `npm run textures` (also before
 * every build) into public/textures. When stores upload real texture images,
 * swap `textureStyle` to use them.
 */
export function textureStyle(t: Texture, scale = 120): CSSProperties {
  const backgroundImage = `url("${asset(`/textures/${textureId(t)}.webp`)}")`;
  const backgroundColor = textureColor(t);
  switch (t.kind) {
    case "paint":
      return { backgroundColor, backgroundImage, backgroundSize: "200px 200px" };
    case "wood":
      // six planks to a 400-unit wide image
      return { backgroundColor, backgroundImage, backgroundSize: `${scale * 2}px ${(scale * 2 * (t.plank ?? 34) * 6) / 400}px` };
    case "tile":
    case "wallpaper":
      return { backgroundColor, backgroundImage, backgroundSize: `${scale}px auto` };
    default:
      return { backgroundColor, backgroundImage, backgroundSize: `${scale}px ${scale}px` };
  }
}

/** A representative flat colour, used for dots and chips. */
export function textureColor(t: Texture) {
  return "color" in t ? t.color : t.base;
}
