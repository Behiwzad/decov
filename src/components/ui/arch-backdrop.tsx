import { cn } from "@/lib/utils";

/**
 * Backdrop in the language of the product: a tiling of isometric room
 * corners (two walls + a floor). A slow scan line sweeps across, and as it
 * passes, some walls get "wallpaper" and some floors get "tiles" for a moment
 * — what Decov's AI does to a photo — then return to bare outlines.
 * Pure SVG + CSS animation, no glow, no shadow.
 */

const S = 30; // hexagon radius
const A = S * 0.866;
const W = 1680;
const H = 560;
const T = 14; // seconds per sweep

type Face = { d: string; kind: "wall" | "floor"; delay: number };

const lines: string[] = [];
const faces: Face[] = [];

// deterministic pseudo-random, so server and client render the same
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

let n = 0;
for (let row = 0; row * S * 1.5 < H + S * 2; row++) {
  for (let col = 0; col * A * 2 < W + A * 2; col++) {
    const cx = col * A * 2 + (row % 2 ? A : 0);
    const cy = row * S * 1.5;
    const P = (x: number, y: number) => `${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)}`;
    const top = P(0, -S);
    const ul = P(-A, -S / 2);
    const ur = P(A, -S / 2);
    const ll = P(-A, S / 2);
    const lr = P(A, S / 2);
    const bot = P(0, S);
    const c = P(0, 0);
    // the corner: vertical edge up, two floor edges down-left / down-right, plus the hexagon rim
    lines.push(`M${c}L${top}M${c}L${ll}M${c}L${lr}M${top}L${ur}L${lr}L${bot}L${ll}L${ul}Z`);

    const r = rnd(n++);
    if (r < 0.13) {
      // the sweep runs right → left (RTL), so the right side lights up first
      const delay = (1 - cx / W) * T * 0.8;
      const pick = Math.floor(rnd(n + 999) * 3);
      if (pick === 0) faces.push({ d: `M${c}L${top}L${ul}L${ll}Z`, kind: "wall", delay });
      else if (pick === 1) faces.push({ d: `M${c}L${top}L${ur}L${lr}Z`, kind: "wall", delay });
      else faces.push({ d: `M${c}L${ll}L${bot}L${lr}Z`, kind: "floor", delay });
    }
  }
}
const grid = lines.join("");

export function ArchBackdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      <svg
        className="absolute inset-0 h-full w-full text-fg [mask-image:radial-gradient(90%_80%_at_50%_30%,black_30%,transparent_80%)]"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMin slice"
        fill="none"
      >
        <defs>
          {/* wallpaper: fine vertical pinstripes */}
          <pattern id="bd-wall" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="var(--primary)" fillOpacity=".04" />
            <path d="M1 0v5" stroke="var(--primary)" strokeOpacity=".2" strokeWidth=".8" />
          </pattern>
          {/* floor: small checker tiles */}
          <pattern id="bd-floor" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="var(--accent)" fillOpacity=".04" />
            <path d="M0 0h4v4H0zM4 4h4v4H4z" fill="var(--accent)" fillOpacity=".13" />
          </pattern>
        </defs>

        <path d={grid} stroke="currentColor" strokeOpacity=".075" strokeWidth="1" strokeLinejoin="round" />

        {faces.map((f, i) => (
          <path
            key={i}
            d={f.d}
            fill={`url(#bd-${f.kind})`}
            stroke={f.kind === "wall" ? "var(--primary)" : "var(--accent)"}
            strokeOpacity=".28"
            strokeWidth="1"
            className="bd-face"
            style={{ animationDelay: `${f.delay.toFixed(2)}s` }}
          />
        ))}

        {/* the scan line */}
        <g className="bd-scan">
          <path d={`M0 0V${H}`} stroke="var(--primary)" strokeOpacity=".35" strokeWidth="1" />
          <path d={`M0 0V${H}`} stroke="var(--primary)" strokeOpacity=".12" strokeWidth="1" strokeDasharray="2 6" transform="translate(10 0)" />
        </g>
      </svg>
    </div>
  );
}
