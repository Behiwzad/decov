import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/cart/checkout-flow";

export const metadata: Metadata = { title: "تکمیل خرید" };

export default function CheckoutPage() {
  return (
    <div className="container-x pb-10 pt-4 md:pt-5">
      <h1 className="mb-4 text-2xl font-bold leading-10 md:text-3xl md:leading-11">تکمیل خرید</h1>
      <CheckoutFlow />
    </div>
  );
}
