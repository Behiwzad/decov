import type { Metadata } from "next";
import { FavoritesView } from "@/components/product/favorites-view";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها" };

export default function FavoritesPage() {
  return (
    <div className="container-x pb-10 pt-4 md:pt-5">
      <FavoritesView />
    </div>
  );
}
