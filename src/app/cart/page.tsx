import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "سبد خرید" };

export default function CartPage() {
  return (
    <div className="container-x pb-10 pt-4 md:pt-5">
      <h1 className="mb-4 text-2xl font-bold leading-10 md:text-3xl md:leading-11">سبد خرید</h1>
      <CartView />
    </div>
  );
}
