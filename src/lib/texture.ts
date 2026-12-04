import type { CSSProperties } from "react";
import type { Texture } from "./data";

/**
 * Procedural material textures.
 * Every product renders as a real, tileable texture (SVG data URL) so the
 * visualizer and product cards work before real product photos exist.
 * When stores upload real texture images, swap `textureStyle` to use them.
 */

const svg = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`,
  )}")`;

// deterministic pseudo random
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

const noise = (id: string, freq: number, opacity: number, octaves = 3) =>
  `<filter id='${id}'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0'/></filter>`;

function wood(base: string, grain: string, plank = 34) {
  const W = 400;
  const rows = 6;
  const H = plank * rows;
  const r = rng(base.length * 97 + plank);
  let body = noise("n", 0.012, 0.18, 2) + `<rect width='${W}' height='${H}' fill='${base}'/>`;
  for (let i = 0; i < rows; i++) {
    const y = i * plank;
    const tone = Math.round((r() - 0.5) * 26);
    body += `<rect y='${y}' width='${W}' height='${plank}' fill='${shade(base, tone)}'/>`;
    // grain lines
    for (let g = 0; g < 5; g++) {
      const gy = y + 3 + r() * (plank - 6);
      const amp = 1 + r() * 2.5;
      body += `<path d='M0 ${gy.toFixed(1)} Q ${W * 0.25} ${(gy + amp).toFixed(1)} ${W * 0.5} ${gy.toFixed(1)} T ${W} ${gy.toFixed(1)}' stroke='${grain}' stroke-opacity='${(0.18 + r() * 0.25).toFixed(2)}' stroke-width='${(0.6 + r()).toFixed(1)}' fill='none'/>`;
    }
    // seams (staggered)
    const seam = (i % 2 === 0 ? 0.35 : 0.8) * W + r() * 40;
    body += `<rect x='${seam.toFixed(0)}' y='${y}' width='1.2' height='${plank}' fill='${grain}' opacity='.55'/>`;
    body += `<rect y='${y + plank - 1}' width='${W}' height='1' fill='${grain}' opacity='.5'/>`;
  }
  body += `<rect width='${W}' height='${H}' filter='url(#n)'/>`;
  return { image: svg(W, H, body), ratio: H / W };
}

function marble(base: string, vein: string) {
  const W = 300;
  const r = rng(base.length * 31 + vein.length);
  let body =
    `<filter id='m'><feTurbulence type='fractalNoise' baseFrequency='0.008 0.02' numOctaves='4' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0'/></filter>` +
    `<rect width='${W}' height='${W}' fill='${base}'/>`;
  for (let i = 0; i < 4; i++) {
    const x0 = r() * W;
    body += `<path d='M${x0.toFixed(0)} -10 C ${(r() * W).toFixed(0)} ${W * 0.3} ${(r() * W).toFixed(0)} ${W * 0.6} ${(r() * W).toFixed(0)} ${W + 10}' stroke='${vein}' stroke-width='${(0.6 + r() * 1.6).toFixed(1)}' fill='none' opacity='${(0.35 + r() * 0.4).toFixed(2)}'/>`;
  }
  body += `<rect width='${W}' height='${W}' filter='url(#m)'/>`;
  return svg(W, W, body);
}

function concrete(base: string) {
  return svg(
    240,
    240,
    `<filter id='c'><feTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0'/></filter><filter id='d'><feTurbulence type='fractalNoise' baseFrequency='0.006' numOctaves='2' seed='8' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .18 0'/></filter><rect width='240' height='240' fill='${base}'/><rect width='240' height='240' filter='url(#d)'/><rect width='240' height='240' filter='url(#c)'/>`,
  );
}

function carpet(base: string, accent: string) {
  return svg(
    120,
    120,
    `<filter id='k'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0'/></filter><rect width='120' height='120' fill='${base}'/><rect width='120' height='120' fill='${accent}' filter='url(#k)'/><rect width='120' height='120' filter='url(#k)' opacity='.5'/>`,
  );
}

function tile(base: string, accent: string, pattern: string) {
  switch (pattern) {
    case "checker":
      return svg(40, 40, `<rect width='40' height='40' fill='${base}'/><rect width='20' height='20' fill='${accent}'/><rect x='20' y='20' width='20' height='20' fill='${accent}'/><path d='M0 0H40M0 20H40M0 40H40M0 0V40M20 0V40M40 0V40' stroke='#000' stroke-opacity='.12' stroke-width='.6'/>`);
    case "encaustic":
      return svg(
        40,
        40,
        `<rect width='40' height='40' fill='${base}'/><g fill='${accent}'><path d='M20 6c4 4 4 10 0 14-4-4-4-10 0-14zM20 34c-4-4-4-10 0-14 4 4 4 10 0 14zM6 20c4-4 10-4 14 0-4 4-10 4-14 0zM34 20c-4 4-10 4-14 0 4-4 10-4 14 0z' opacity='.9'/><circle cx='0' cy='0' r='5'/><circle cx='40' cy='0' r='5'/><circle cx='0' cy='40' r='5'/><circle cx='40' cy='40' r='5'/></g><circle cx='20' cy='20' r='2.4' fill='${base}'/><g fill='none' stroke='#5c6670' stroke-opacity='.55' stroke-width='.8'><path d='M8 0 Q20 8 32 0M8 40 Q20 32 32 40M0 8 Q8 20 0 32M40 8 Q32 20 40 32'/></g><path d='M0 0H40V40H0Z' fill='none' stroke='#000' stroke-opacity='.1' stroke-width='.8'/>`,
      );
    case "hex": {
      const s = 10;
      const w = Math.sqrt(3) * s;
      const W = w;
      const H = 3 * s;
      const hex = (cx: number, cy: number) => {
        const pts = Array.from({ length: 6 }, (_, i) => {
          const a = (Math.PI / 3) * i + Math.PI / 6;
          return `${(cx + (s - 0.7) * Math.cos(a)).toFixed(2)},${(cy + (s - 0.7) * Math.sin(a)).toFixed(2)}`;
        }).join(" ");
        return `<polygon points='${pts}' fill='${base}'/>`;
      };
      return svg(
        W,
        H,
        `<rect width='${W}' height='${H}' fill='${accent}'/>${hex(0, 0)}${hex(W, 0)}${hex(W / 2, H / 2)}${hex(0, H)}${hex(W, H)}`,
      );
    }
    case "subway":
      return svg(60, 30, `<rect width='60' height='30' fill='${accent}'/><rect x='.8' y='.8' width='58.4' height='13.4' rx='1' fill='${base}'/><rect x='-29.2' y='15.8' width='58.4' height='13.4' rx='1' fill='${base}'/><rect x='30.8' y='15.8' width='58.4' height='13.4' rx='1' fill='${base}'/>`);
    case "terrazzo": {
      const r = rng(11);
      let chips = "";
      for (let i = 0; i < 40; i++) {
        const c = i % 3 === 0 ? accent : i % 3 === 1 ? shade(accent, 30) : shade(base, -30);
        chips += `<ellipse cx='${(r() * 120).toFixed(0)}' cy='${(r() * 120).toFixed(0)}' rx='${(1 + r() * 3).toFixed(1)}' ry='${(1 + r() * 2).toFixed(1)}' transform='rotate(${(r() * 180).toFixed(0)} 60 60)' fill='${c}' opacity='.8'/>`;
      }
      return svg(120, 120, `<rect width='120' height='120' fill='${base}'/>${chips}<path d='M0 0H120V120H0Z' fill='none' stroke='#000' stroke-opacity='.1'/>`);
    }
    case "chevron": {
      // planks laid in a chevron, each with its own tone and a few grain lines
      const tones = [base, accent, shade(base, -12), shade(base, 10)];
      let g = "";
      for (let row = 0; row < 4; row++) {
        const y = row * 20;
        const a = tones[row % 4];
        const b = tones[(row + 2) % 4];
        g += `<path d='M0 ${y} L20 ${y + 10} L20 ${y + 30} L0 ${y + 20}Z' fill='${a}'/><path d='M20 ${y + 10} L40 ${y} L40 ${y + 20} L20 ${y + 30}Z' fill='${b}'/>`;
        g += `<path d='M2 ${y + 6} L18 ${y + 14} M2 ${y + 13} L18 ${y + 21} M22 ${y + 14} L38 ${y + 6} M22 ${y + 21} L38 ${y + 13}' stroke='#000' stroke-opacity='.08' stroke-width='.6'/>`;
      }
      return svg(40, 80, `<rect width='40' height='80' fill='${base}'/>${g}<path d='M20 0V80' stroke='#000' stroke-opacity='.18' stroke-width='.5'/>`);
    }
    case "zellige": {
      const r = rng(base.length * 31);
      let g = "";
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const c = shade(base, Math.round((r() - 0.5) * 34));
          g += `<rect x='${x * 20 + 0.8}' y='${y * 20 + 0.8}' width='18.4' height='18.4' rx='1.2' fill='${c}'/><ellipse cx='${x * 20 + 6 + r() * 6}' cy='${y * 20 + 6 + r() * 4}' rx='${3 + r() * 3}' ry='${1.5 + r() * 2}' fill='#fff' opacity='${(0.12 + r() * 0.16).toFixed(2)}'/>`;
        }
      return svg(80, 80, `<rect width='80' height='80' fill='${accent}'/>${g}`);
    }
    case "scallop":
      return svg(
        24,
        24,
        `<rect width='24' height='24' fill='${accent}'/><g fill='${base}' stroke='${accent}' stroke-width='1.2'><path d='M-12 12a12 12 0 0 1 24 0v12h-24Z'/><path d='M12 12a12 12 0 0 1 24 0v12h-24Z'/><path d='M0 24a12 12 0 0 1 24 0v12H0Z'/><path d='M0 0a12 12 0 0 1 24 0v12H0Z' transform='translate(0 0)'/></g><g fill='#fff' opacity='.14'><ellipse cx='12' cy='6' rx='5' ry='2'/><ellipse cx='0' cy='18' rx='5' ry='2'/><ellipse cx='24' cy='18' rx='5' ry='2'/></g>`,
      );
  }
  return svg(10, 10, `<rect width='10' height='10' fill='${base}'/>`);
}

function wallpaper(base: string, accent: string, pattern: string) {
  switch (pattern) {
    case "stripes":
      return svg(40, 40, `<rect width='40' height='40' fill='${base}'/><rect x='6' width='8' height='40' fill='${accent}' opacity='.7'/><rect x='26' width='2' height='40' fill='${accent}'/>`);
    case "geo":
      return svg(40, 40, `<rect width='40' height='40' fill='${base}'/><path d='M0 20 L20 0 L40 20 L20 40 Z' fill='none' stroke='${accent}' stroke-width='1.2'/><circle cx='20' cy='20' r='2' fill='${accent}'/>`);
    case "floral":
      return svg(
        60,
        60,
        `<rect width='60' height='60' fill='${base}'/><g fill='${accent}'><g transform='translate(15 15)'><circle r='3'/><ellipse cy='-7' rx='3' ry='5'/><ellipse cy='7' rx='3' ry='5'/><ellipse cx='-7' rx='5' ry='3'/><ellipse cx='7' rx='5' ry='3'/></g><g transform='translate(45 45)' opacity='.8'><circle r='2.5'/><ellipse cy='-6' rx='2.5' ry='4'/><ellipse cy='6' rx='2.5' ry='4'/><ellipse cx='-6' rx='4' ry='2.5'/><ellipse cx='6' rx='4' ry='2.5'/></g></g><path d='M30 30 q6 -10 14 -8 M30 30 q-8 8 -14 6' stroke='${accent}' stroke-width='1' fill='none' opacity='.6'/>`,
      );
    case "deco":
      return svg(
        40,
        40,
        `<rect width='40' height='40' fill='${base}'/><g fill='none' stroke='${accent}' stroke-width='1.1'>${[20, 14, 8, 2]
          .map((r) => `<path d='M${20 - r} 40a${r} ${r} 0 0 1 ${2 * r} 0'/><path d='M${-r} 20a${r} ${r} 0 0 1 ${2 * r} 0'/><path d='M${40 - r} 20a${r} ${r} 0 0 1 ${2 * r} 0'/>`)
          .join("")}<path d='M20 20V40M10 23l10 17M30 23 20 40'/></g>`,
      );
    case "palm":
      return svg(
        90,
        90,
        `<rect width='90' height='90' fill='${base}'/><g fill='${accent}'><path d='M20 70C14 52 18 30 34 16c-4 18-6 36-14 54Z' opacity='.85'/><path d='M22 70c4-18 16-32 34-38-10 14-20 28-34 38Z' opacity='.65'/><path d='M62 40c-2-14 4-28 18-36-2 14-8 26-18 36Z' opacity='.8'/><path d='M64 42c10-8 22-10 32-6-10 6-20 8-32 6Z' opacity='.6'/><path d='M60 88c-4-10 0-22 10-28-2 10-4 20-10 28Z' opacity='.7'/></g><g stroke='${base}' stroke-width='.8' opacity='.6'><path d='M20 70 33 18M22 70 54 33M62 40 79 6'/></g>`,
      );
    case "wave":
      return svg(40, 16, `<rect width='40' height='16' fill='${base}'/><path d='M0 8q10-7 20 0t20 0' fill='none' stroke='${accent}' stroke-width='1.4' stroke-linecap='round'/>`);
    case "arch":
      return svg(40, 40, `<rect width='40' height='40' fill='${base}'/><path d='M4 40 V22 a16 16 0 0 1 32 0 V40' fill='none' stroke='${accent}' stroke-width='3'/><path d='M12 40 V24 a8 8 0 0 1 16 0 V40' fill='${accent}' opacity='.35'/>`);
  }
  return svg(10, 10, `<rect width='10' height='10' fill='${base}'/>`);
}

export function textureStyle(t: Texture, scale = 120): CSSProperties {
  switch (t.kind) {
    case "paint":
      return {
        backgroundColor: t.color,
        backgroundImage: svg(
          200,
          200,
          `<filter id='p'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .06 0'/></filter><rect width='200' height='200' filter='url(#p)'/>`,
        ),
        backgroundSize: "200px 200px",
      };
    case "wood": {
      const w = wood(t.base, t.grain, t.plank);
      return { backgroundColor: t.base, backgroundImage: w.image, backgroundSize: `${scale * 2}px ${scale * 2 * w.ratio}px` };
    }
    case "marble":
      return { backgroundColor: t.base, backgroundImage: marble(t.base, t.vein), backgroundSize: `${scale}px ${scale}px` };
    case "concrete":
      return { backgroundColor: t.base, backgroundImage: concrete(t.base), backgroundSize: `${scale}px ${scale}px` };
    case "carpet":
      return { backgroundColor: t.base, backgroundImage: carpet(t.base, t.accent), backgroundSize: `${scale}px ${scale}px` };
    case "tile":
      return { backgroundColor: t.base, backgroundImage: tile(t.base, t.accent, t.pattern), backgroundSize: `${scale}px auto` };
    case "wallpaper":
      return { backgroundColor: t.base, backgroundImage: wallpaper(t.base, t.accent, t.pattern), backgroundSize: `${scale}px auto` };
  }
}

/** A representative flat colour, used for dots and chips. */
export function textureColor(t: Texture) {
  return "color" in t ? t.color : t.base;
}
