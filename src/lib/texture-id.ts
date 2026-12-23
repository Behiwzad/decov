import type { Texture } from "./data";

/** File name of a texture's image: the values it is drawn from. All paints share one transparent grain. */
export const textureId = (t: Texture) =>
  t.kind === "paint" ? "paint" : Object.values(t).join("-").replaceAll("#", "").toLowerCase();
