import type { Metadata } from "next";
import { FavoritesView } from "@/components/product/favorites-view";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها" };

export default function FavoritesPage() {
  return (
    <div className="container-x py-10 md:py-14">
      <FavoritesView />
    </div>
  );
}
