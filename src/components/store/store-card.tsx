import Link from "next/link";
import type { Store } from "@/lib/data";
import { categories, productsOfStore } from "@/lib/data";
import { textureStyle } from "@/lib/texture";
import { fa, faCompact, faDecimal } from "@/lib/utils";
import { ImageSlot } from "@/components/ui/image-slot";
import { PlanBadge, StoreAvatar } from "@/components/ui/bits";
import { Icon, Location01Icon, Star } from "@/components/ui/icon";

/**
 * Store card. Long names truncate, categories collapse to "+n", and the
 * stats sit in a fixed 3-cell grid so they never wrap into each other.
 */
export function StoreCard({ store }: { store: Store }) {
  const items = productsOfStore(store.slug);
  const cats = store.categories.map((c) => categories.find((x) => x.slug === c)!.name);

  return (
    <Link
      href={`/stores/${store.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl panel transition-[border-color,transform,translate,scale] duration-300 hover:-translate-y-0.5 hover:border-line-strong"
    >
      <ImageSlot id={store.cover} alt={`کاور ${store.name}`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[2/1]">
        <span className="absolute end-3 top-3 flex items-center gap-1 rounded-lg border border-line bg-surface/85 px-2 py-1 text-xs text-fg">
          <Icon icon={Location01Icon} size={13} />
          {store.city}
        </span>
      </ImageSlot>

      <div className="flex flex-1 flex-col p-4">
        <div className="-mt-10 flex items-end gap-3">
          <StoreAvatar store={store} size={56} className="ring-4 ring-surface" />
          <div className="mb-0.5 flex min-w-0 flex-1 justify-end">
            <PlanBadge plan={store.plan} />
          </div>
        </div>

        <div className="mt-3 flex min-w-0 items-center gap-1.5">
          <h3 className="truncate text-base font-bold">{store.name}</h3>
        </div>
        <p className="mt-1 truncate text-sm text-muted">{store.tagline}</p>

        <div className="mt-3 flex min-w-0 items-center gap-1.5 overflow-hidden">
          {cats.slice(0, 2).map((c) => (
            <span key={c} className="truncate rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">
              {c}
            </span>
          ))}
          {cats.length > 2 && <span className="shrink-0 rounded-lg bg-surface-2 px-2 py-1 text-xs font-medium text-muted">+{fa(cats.length - 2)}</span>}
        </div>

        <div className="mt-4 flex gap-1.5">
          {items.slice(0, 5).map((p) => (
            <span key={p.id} className="aspect-square flex-1 rounded-lg ring-1 ring-inset ring-line" style={textureStyle(p.texture, 36)} />
          ))}
          {Array.from({ length: Math.max(0, 5 - items.length) }).map((_, i) => (
            <span key={i} className="aspect-square flex-1 rounded-lg border border-dashed border-line" />
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="grid grid-cols-3 divide-x divide-line rounded-2xl bg-surface-2 py-2.5 text-center">
            <Stat label="امتیاز">
              <Star size={13} />
              {faDecimal(store.rating)}
            </Stat>
            <Stat label="محصول">{fa(items.length)}</Stat>
            <Stat label="دنبال‌کننده">{faCompact(store.followers)}</Stat>
          </div>
        </div>
      </div>

    </Link>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-0.5 px-1">
      <span className="flex items-center gap-1 whitespace-nowrap text-sm font-extrabold">{children}</span>
      <span className="truncate text-xs text-muted">{label}</span>
    </div>
  );
}
