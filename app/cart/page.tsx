import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Сагс",
  description: "Таны сагсанд байгаа бараа.",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <h1 className="pb-8 pt-6 font-display text-[2rem] font-medium tracking-[-0.03em] sm:pt-10 sm:text-5xl">Сагс</h1>
      <CartView />
    </div>
  );
}
