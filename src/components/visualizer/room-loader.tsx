import { cn } from "@/lib/utils";

/** Loading mark: a room corner whose left wall, right wall and floor light up in turn. */
export function RoomLoader({ label = "در حال آماده‌سازی اتاق", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col items-center gap-4 text-sm font-medium text-fg", className)}>
      <svg viewBox="0 0 56 64" className="h-16 w-14" fill="currentColor" stroke="currentColor" strokeLinejoin="round" aria-hidden>
        {["M2 17 28 2v30L2 47Z", "M54 17 28 2v30l26 15Z", "M28 32 2 47l26 15 26-15Z"].map((d, i) => (
          <path key={d} d={d} fillOpacity="0.55" strokeWidth="1.5" className="animate-corner" style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
      </svg>
      {label}
    </div>
  );
}

const bone = "rounded-xl bg-surface-2";

/** The smart room's own layout in outline, shown while the page itself is loading. */
export function VisualizerSkeleton() {
  return (
    <div className="grid gap-4 lg:h-full lg:grid-cols-[232px_1fr_292px] lg:gap-3 xl:grid-cols-[272px_1fr_340px]">
      <div aria-hidden className="order-3 flex flex-col gap-4 overflow-hidden rounded-3xl panel p-4 lg:order-1">
        <div className={cn(bone, "h-5 w-24")} />
        <div className="grid shrink-0 grid-cols-2 gap-2">
          <div className={cn(bone, "h-16")} />
          <div className={cn(bone, "h-16")} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className={cn(bone, "aspect-[4/3]")} />
          ))}
        </div>
      </div>
      <div className="order-1 grid min-h-[460px] place-items-center rounded-3xl border border-line bg-surface lg:order-2">
        <RoomLoader />
      </div>
      <div aria-hidden className="order-2 flex max-h-[640px] flex-col gap-4 overflow-hidden rounded-3xl panel p-4 lg:order-3 lg:max-h-none">
        <div className={cn(bone, "h-5 w-28")} />
        <div className={cn(bone, "h-10 shrink-0")} />
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={cn(bone, "size-14 shrink-0")} />
            <div className="flex flex-1 flex-col gap-2">
              <div className={cn(bone, "h-4 w-3/4")} />
              <div className={cn(bone, "h-3 w-1/2")} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
