"use client";

import { useState } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import type { CartProductInput } from "@/components/cart/cart-provider";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice } from "@/lib/format";

export function PurchasePanel({ product }: { product: CartProductInput }) {
  const [qty, setQty] = useState(1);
  const { lines } = useCart();
  const inCart = lines.find((l) => l.id === product.id)?.quantity ?? 0;
  const soldOut = product.stock <= 0;
  const room = Math.max(1, Math.min(product.stock - inCart, 99));
  const quantity = Math.min(qty, room);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        {!soldOut ? (
          <QuantityStepper value={quantity} max={room} onChange={setQty} label="Тоо ширхэг" />
        ) : null}
        <AddToCartButton product={product} quantity={quantity} variant="primary" className="min-w-[12rem] flex-1 sm:flex-none" />
      </div>
      {inCart > 0 ? (
        <p className="tnum mt-3 text-sm text-muted">Сагсанд {inCart} ширхэг байна.</p>
      ) : null}

      {/* Phones: price and the add button stay within thumb reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-muted">{product.name}</p>
            <p className="tnum font-display text-lg font-medium">{formatPrice(product.price)}</p>
          </div>
          <AddToCartButton product={product} quantity={quantity} variant="primary" className="shrink-0 px-5" />
        </div>
      </div>
    </>
  );
}
