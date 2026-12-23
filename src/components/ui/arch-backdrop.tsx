import { cn } from "@/lib/utils";

// isometric tiles: the same wall/wall/floor corner the products cover
const R = 44;
const W = Math.round(R * Math.sqrt(3) * 100) / 100;
const H = R * 3;

// wider than a 4K screen and centred, so the lattice always runs past both edges
const WIDTH = 3840;

const cube = (x: number, y: number) =>
  `M${x} ${y - R}L${x + W / 2} ${y - R / 2}V${y + R / 2}L${x} ${y + R}L${x - W / 2} ${y + R / 2}V${y - R / 2}ZM${x - W / 2} ${y - R / 2}L${x} ${y}L${x + W / 2} ${y - R / 2}M${x} ${y}V${y + R}`;

/** Faces that glow in turn: column, row, face. Even rows sit on the grid, odd rows half a tile across. */
const LIT: [number, number, "top" | "left" | "right"][] = [
  [2, 1, "top"], [4, 3, "left"], [5, 0, "right"], [7, 2, "top"], [9, 1, "left"], [10, 4, "right"], [12, 0, "top"],
  [13, 3, "left"], [15, 1, "right"], [16, 4, "top"], [18, 2, "left"], [20, 0, "right"], [21, 3, "top"], [1, 5, "right"], [22, 5, "left"],
];

const face = (c: number, r: number, f: "top" | "left" | "right") => {
  const x = c * W + (r % 2 ? W / 2 : 0);
  const y = (r * H) / 2;
  const h = W / 2;
  if (f === "top") return `M${x} ${y - R}L${x + h} ${y - R / 2}L${x} ${y}L${x - h} ${y - R / 2}Z`;
  const k = f === "right" ? h : -h;
  return `M${x} ${y}L${x + k} ${y - R / 2}V${y + R / 2}L${x} ${y + R}Z`;
};

const FACES = [...LIT, ...LIT.map(([c, r, f]) => [c + 25, r, f] as const)];

/** Page-top backdrop: a quiet tile lattice under one faint light. A few faces lift slightly, one group after another. */
export function ArchBackdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 -top-32 bottom-0 -z-10 overflow-hidden mask-b-from-40%", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,var(--horizon),transparent)]" />
      <svg width={WIDTH} height="840" className="absolute left-1/2 top-0 -translate-x-1/2 text-muted">
        <defs>
          <pattern id="tiles" width={W} height={H} patternUnits="userSpaceOnUse">
            <path d={[cube(0, 0), cube(W, 0), cube(W / 2, H / 2), cube(0, H), cube(W, H)].join("")} fill="none" stroke="currentColor" strokeOpacity="0.1" />
          </pattern>
        </defs>
        <rect width={WIDTH} height="840" fill="url(#tiles)" />
      </svg>
      {/* three layers in all, so the browser fades three pictures instead of thirty shapes */}
      {[0, 1, 2].map((g) => (
        <svg key={g} width={WIDTH} height="840" className={"absolute left-1/2 top-0 -translate-x-1/2 animate-breathe fill-violet-200 opacity-5"} style={{ animationDelay: `${-g * 3}s` }}>
          <path d={FACES.filter((_, i) => i % 3 === g).map(([c, r, f]) => face(c, r, f)).join("")} />
        </svg>
      ))}
    </div>
  );
}
