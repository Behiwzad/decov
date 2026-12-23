"use client";

import { Icon, FavouriteIcon, PlusSignIcon } from "@/components/ui/icon";
import { addToCart } from "@/lib/cart";
import { toggleFavorite, useIsFavorite } from "@/lib/favorites";
import { cx } from "@/lib/cx";

export function FavoriteButton({ id, name }: { id: string; name: string }) {
  const liked = useIsFavorite(id);
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(id, name)}
      aria-label={`${liked ? "حذف از" : "افزودن به"} علاقه‌مندی‌ها: ${name}`}
      aria-pressed={liked}
      className={cx("absolute end-3 top-3 grid size-9 place-items-center rounded-lg bg-surface/80 transition-colors hover:bg-surface", liked ? "text-primary" : "text-fg")}
    >
      <Icon icon={FavouriteIcon} size={18} className={cx(liked && "fill-primary")} />
    </button>
  );
}

export function AddButton({ id, name }: { id: string; name: string }) {
  return (
    <button
      type="button"
      aria-label={`افزودن به سبد: ${name}`}
      onClick={() => addToCart(id, 1, name)}
      className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary transition-colors hover:bg-primary-solid hover:text-primary-fg"
    >
      <Icon icon={PlusSignIcon} size={18} />
    </button>
  );
}
