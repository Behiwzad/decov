const CELL = 88;

/** Price tags and percent signs sliding diagonally by exactly one cell, so the loop has no seam. Transform only. */
export function OfferPattern() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-(--cut) overflow-hidden lg:inset-y-0 lg:start-0 lg:end-auto lg:h-auto lg:w-(--cut)">
      <svg className="absolute -top-22 -left-22 h-[calc(100%+5.5rem)] w-[calc(100%+5.5rem)] animate-tags text-white/7">
        <defs>
          <pattern id="offer-tags" width={CELL} height={CELL} patternUnits="userSpaceOnUse">
            <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {/* tag */}
              <g transform="translate(22 22) rotate(20)">
                <path d="M0-13 9-5V10a3 3 0 0 1-3 3H-6a3 3 0 0 1-3-3V-5Z" />
                <circle cy="-4" r="1.75" />
              </g>
              {/* percent */}
              <g transform="translate(66 66)">
                <path d="M6-7-6 7" />
                <circle cx="-5" cy="-5" r="2.5" />
                <circle cx="5" cy="5" r="2.5" />
              </g>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#offer-tags)" />
      </svg>
    </div>
  );
}
