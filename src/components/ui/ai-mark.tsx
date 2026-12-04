import { cn } from "@/lib/utils";

/**
 * Decov's own AI symbol: half a room corner (one wall + the floor tile)
 * whose missing wall has become a spark — "the room, completed by AI".
 */
export function AiMark({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} aria-hidden>
      <path d="M11 4.5v8.8M11 4.5 3.8 8.6v8.6M11 13.3l-7.2 3.9 7.2 4.1 7.3-4.1-7.3-3.9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M11 13.3 3.8 17.2l7.2 4.1 7.3-4.1Z" fill="currentColor" opacity=".18" />
      <path d="M18 2.8c.35 2.3 1.05 3.05 3.2 3.4-2.15.35-2.85 1.1-3.2 3.4-.35-2.3-1.05-3.05-3.2-3.4 2.15-.35 2.85-1.1 3.2-3.4Z" fill="currentColor" />
      <circle cx="20.3" cy="11.3" r="1" fill="currentColor" opacity=".7" />
    </svg>
  );
}
