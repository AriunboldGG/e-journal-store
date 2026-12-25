"use client";

import { useId, useRef, useState } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import type { CartProductInput } from "@/components/cart/cart-provider";
import { useCart } from "@/components/cart/cart-provider";
import { cx, formatPrice } from "@/lib/format";

export function PurchasePanel({ product, sizes }: { product: CartProductInput; sizes: string[] }) {
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const groupRef = useRef<HTMLFieldSetElement>(null);
  const errorId = useId();
  const { lines } = useCart();
  const needsSize = sizes.length > 0;
  const inCart = lines.filter((l) => l.id === product.id).reduce((n, l) => n + l.quantity, 0);
  const soldOut = product.stock <= 0;
  const room = Math.max(1, Math.min(product.stock - inCart, 99));
  const quantity = Math.min(qty, room);

  const askForSize = () => {
    setSizeError(true);
    groupRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    groupRef.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
  };

  const button = (className: string) => (
    <AddToCartButton
      product={product}
      quantity={quantity}
      variant="primary"
      className={className}
      needsSize={needsSize}
      chosenSize={size}
      onMissingSize={askForSize}
    />
  );

  return (
    <>
      {needsSize && !soldOut ? (
        <fieldset
          ref={groupRef}
          className="mb-5 scroll-mt-32"
          aria-describedby={sizeError ? errorId : undefined}
        >
          <legend className="mb-3 text-sm font-semibold text-muted">
            Хэмжээ{size ? <span className="text-text">: {size}</span> : null}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <label key={s} className="relative">
                <input
                  type="radio"
                  name="size"
                  value={s}
                  checked={size === s}
                  onChange={() => {
                    setSize(s);
                    setSizeError(false);
                  }}
                  className="peer sr-only"
                />
                <span
                  className={cx(
                    "tnum inline-flex min-h-11 min-w-12 cursor-pointer items-center justify-center rounded-full border px-4 font-medium transition-colors",
                    "border-line bg-surface-2 text-text hover:border-line-strong",
                    "peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                    sizeError && "border-danger/70",
                  )}
                >
                  {s}
                </span>
              </label>
            ))}
          </div>
          {sizeError ? (
            <p id={errorId} role="alert" className="error-text">
              Хэмжээгээ сонгоно уу.
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {!soldOut ? (
          <QuantityStepper value={quantity} max={room} onChange={setQty} label="Тоо ширхэг" />
        ) : null}
        {button("min-w-[12rem] flex-1 sm:flex-none")}
      </div>
      {inCart > 0 ? (
        <p className="tnum mt-3 text-sm text-muted">Сагсанд {inCart} ширхэг байна.</p>
      ) : null}

      {/* Phones: price and the add button stay within thumb reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-muted">
              {product.name}
              {size ? ` · ${size}` : ""}
            </p>
            <p className="tnum font-display text-lg font-medium">{formatPrice(product.price)}</p>
          </div>
          {button("shrink-0 px-5")}
        </div>
      </div>
    </>
  );
}
