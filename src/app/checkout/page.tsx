import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/cart/checkout-flow";

export const metadata: Metadata = { title: "تکمیل خرید" };

export default function CheckoutPage() {
  return (
    <div className="container-x py-10 md:py-14">
      <h1 className="mb-8 text-3xl font-extrabold md:text-4xl">تکمیل خرید</h1>
      <CheckoutFlow />
    </div>
  );
}
