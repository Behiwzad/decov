"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { StoreAvatar } from "@/components/ui/bits";
import { Icon, Search01Icon } from "@/components/ui/icon";
import { getStore, products, stores } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { cx } from "@/lib/cx";
import { normalizeFa, toman } from "@/lib/utils";

/** Header search with instant product and store matches; Enter opens the full results. */
export function SearchBox({ id, className, autoFocus, onDone }: { id: string; className?: string; autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const root = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const term = normalizeFa(q);
  const hitProducts = term ? products.filter((p) => normalizeFa(p.name).includes(term)).slice(0, 5) : [];
  const hitStores = term ? stores.filter((s) => normalizeFa(s.name + s.city).includes(term)).slice(0, 3) : [];
  const show = open && hitProducts.length + hitStores.length > 0;
  const row = "flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-surface-2 focus-visible:bg-surface-2";

  return (
    <form
      ref={root}
      role="search"
      className={cx("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        setOpen(false);
        onDone?.();
        router.push(term ? `/products?q=${encodeURIComponent(term)}` : "/products");
      }}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <label htmlFor={id} className="sr-only">
        جستجوی محصول یا فروشگاه
      </label>
      <Icon icon={Search01Icon} size={20} className="pointer-events-none absolute start-4 top-3 text-muted md:top-2.5" />
      <input
        id={id}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        autoFocus={autoFocus}
        value={q}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        placeholder="جستجوی محصول یا فروشگاه"
        className="h-12 w-full rounded-xl border border-line-strong bg-surface/60 ps-12 pe-4 text-base transition-colors placeholder:text-muted hover:border-primary/60 focus:border-primary focus-visible:outline-none focus:ring-3 focus:ring-primary/20 md:h-10 md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {show && (
        <div className="mt-2">
          {hitStores.map((s) => (
            <Link key={s.slug} href={`/stores/${s.slug}`} onClick={onDone} className={row}>
              <StoreAvatar store={s} size={32} />
              <span className="flex-1 truncate font-medium">{s.name}</span>
              <span className="text-xs text-muted">فروشگاه · {s.city}</span>
            </Link>
          ))}
          {hitProducts.map((p) => (
            <Link key={p.id} href={`/products/${p.id}`} onClick={onDone} className={row}>
              <span className="size-8 shrink-0 rounded-lg" style={textureStyle(p.texture, 28)} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{p.name}</span>
                <span className="truncate text-xs text-muted">{getStore(p.store)!.name}</span>
              </span>
              <span className="shrink-0 text-xs font-bold">{toman(p.price)}</span>
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}
