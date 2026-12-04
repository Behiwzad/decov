import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "سبد خرید" };

export default function CartPage() {
  return (
    <div className="container-x py-10 md:py-14">
      <h1 className="mb-8 text-3xl font-extrabold md:text-4xl">سبد خرید</h1>
      <CartView />
    </div>
  );
}
