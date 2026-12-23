"use client";

import { useSyncExternalStore } from "react";
import { StoreAvatar } from "@/components/ui/bits";
import { ButtonLink } from "@/components/ui/button";
import { Icon, CallIcon, Location01Icon, Route01Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import type { Store } from "@/lib/data";

const DAYS = [
  { key: "Sat", short: "ش", name: "شنبه" },
  { key: "Sun", short: "ی", name: "یکشنبه" },
  { key: "Mon", short: "د", name: "دوشنبه" },
  { key: "Tue", short: "س", name: "سه‌شنبه" },
  { key: "Wed", short: "چ", name: "چهارشنبه" },
  { key: "Thu", short: "پ", name: "پنجشنبه" },
  { key: "Fri", short: "ج", name: "جمعه" },
];
const OPEN = 9;
const CLOSE = 20;

/** "Sat 14": weekday and hour in Tehran, whatever the visitor's own clock says. Empty on the server. */
const tehranNow = () => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  return `${parts.find((p) => p.type === "weekday")!.value} ${parts.find((p) => p.type === "hour")!.value}`;
};
const everyMinute = (tick: () => void) => {
  const t = setInterval(tick, 60_000);
  return () => clearInterval(t);
};

/** A map fills the block; one plate on it answers where, when and how to call. */
export function StoreContact({ store }: { store: Store }) {
  const [day, hour] = useSyncExternalStore(everyMinute, tehranNow, () => "").split(" ");
  const open = day !== "Fri" && +hour >= OPEN && +hour < CLOSE;

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate scroll-mt-40 overflow-hidden rounded-3xl border border-line bg-surface-2 lg:flex lg:min-h-[30rem] lg:p-4">
      <StreetMap store={store} />
      <div className="relative z-10 -mt-6 flex flex-col gap-6 rounded-3xl border-t border-line bg-surface p-5 md:p-7 lg:mt-0 lg:w-[27rem] lg:justify-between lg:rounded-2xl lg:border lg:shadow-lg">
        <div className="flex flex-col gap-3">
          <span className="flex h-6 items-center gap-2 text-sm text-muted">
            {day && (
              <>
                <span aria-hidden className={cx("size-2 rounded-full", open ? "bg-success" : "bg-subtle")} />
                {open ? "الان باز است، تا ساعت ۲۰" : "الان بسته است"}
              </>
            )}
          </span>
          <h2 id="contact-title" className="text-balance text-2xl font-bold leading-10 md:text-3xl md:leading-[1.45]">
            به {store.name} سر بزن
          </h2>
          <p className="flex items-start gap-2 text-base leading-7 text-muted">
            <Icon icon={Location01Icon} size={18} className="mt-1 shrink-0 text-primary" />
            {store.address}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-semibold">ساعت کاری</span>
            <span className="text-muted">۹ تا ۲۰</span>
          </div>
          <ul className="grid grid-cols-7 gap-1.5">
            {DAYS.map((d) => (
              <li
                key={d.key}
                aria-label={`${d.name}: ${d.key === "Fri" ? "تعطیل" : "۹ تا ۲۰"}`}
                aria-current={d.key === day ? "date" : undefined}
                className={cx(
                  "grid h-10 place-items-center rounded-lg text-sm",
                  d.key === "Fri" ? "border border-dashed border-line-strong text-subtle" : "bg-surface-2",
                  d.key === day && "font-bold ring-2 ring-primary",
                )}
              >
                {d.short}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 border-t border-line pt-5">
          <a href={`tel:${store.phone}`} className="w-fit text-2xl font-bold transition-colors hover:text-primary md:text-3xl">
            <bdi dir="ltr">{store.phone}</bdi>
          </a>
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink href={`tel:${store.phone}`} size="xl">
              <Icon icon={CallIcon} size={18} />
              تماس
            </ButtonLink>
            <ButtonLink href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name}، ${store.address}`)}`} target="_blank" rel="noopener noreferrer" size="xl" variant="outline">
              <Icon icon={Route01Icon} size={18} />
              مسیریابی
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Drawn streets around the store. A picture, not a real map: the directions button opens one. */
function StreetMap({ store }: { store: Store }) {
  return (
    <div aria-hidden className="relative h-64 overflow-hidden lg:absolute lg:inset-0 lg:h-auto">
      <svg className="absolute inset-0 size-full" viewBox="0 0 1200 480" preserveAspectRatio="xMinYMid slice" fill="none">
        <path d="M-20 330C90 300 170 390 300 372S520 290 640 330 900 440 1220 392V500H-20Z" className="fill-accent-soft" />
        <path d="M470 20h150l26 118-150 34ZM92 40l120-14 22 100-124 20Z" className="fill-success-soft" />
        <g className="stroke-surface-3" strokeWidth="8">
          <path d="M-20 96 1220-16M-20 176 1220 62M-20 262 1220 150M60-20l96 520M176-20l96 520M420-20l96 520M548-20l96 520M690-20l96 520M826-20l96 520M960-20l96 520M1090-20l96 520" />
        </g>
        <g className="stroke-surface" strokeLinecap="round">
          <path d="M-20 222C200 190 330 236 520 200S900 96 1220 108" strokeWidth="20" />
          <path d="M286-20C310 120 330 250 392 500" strokeWidth="16" />
        </g>
        <path d="M-20 222C200 190 330 236 520 200S900 96 1220 108" className="stroke-line-strong" strokeWidth="1.5" strokeDasharray="10 12" />
      </svg>
      <div className="absolute left-1/2 top-[44%] flex -translate-x-1/2 -translate-y-full flex-col items-center lg:left-[27%]">
        <span className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-2 pe-4 shadow-lg">
          <StoreAvatar store={store} size={40} />
          <span className="flex flex-col whitespace-nowrap">
            <span className="text-sm font-bold">{store.name}</span>
            <span className="text-xs text-muted">{store.city}</span>
          </span>
        </span>
        <span className="h-5 w-0.5 bg-primary" />
        <span className="size-3 rounded-full border-2 border-surface bg-primary ring-6 ring-primary/20" />
      </div>
    </div>
  );
}
