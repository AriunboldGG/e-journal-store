"use client";

import { useId, useRef, useState } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import type { CartProductInput } from "@/components/cart/cart-provider";
import { useCart } from "@/components/cart/cart-provider";
import type { ProductVariant } from "@/lib/data/types";
import { cx, formatPrice } from "@/lib/format";

type Props = { product: CartProductInput; sizes: string[]; variants: ProductVariant[] };

const chip = cx(
  "inline-flex min-h-12 cursor-pointer items-center rounded-full border border-line bg-surface-2 px-4 font-medium text-text transition-colors",
  "hover:border-line-strong peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
  "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
);

/** Dot colour for the colour names in use; unknown names get no fill. */
const swatch: Record<string, string> = {
  Хар: "#111111",
  Цагаан: "#ffffff",
  Шар: "#f2c230",
  Ягаан: "#eaa0b0",
  "Тоос ягаан": "#c98a90",
  "Улбар шар": "#e8660f",
  Цэнхэр: "#3f6fb5",
  "Хар хөх": "#1f2a4d",
  Цөцгий: "#efe3cc",
  Шаргал: "#c8955a",
  Саарал: "#9a9ea3",
  Хаки: "#7a7447",
  "Саарал, хаки": "#8b8a6a",
  Хүрэн: "#7a4a2b",
  "Хүрэн улаан": "#7c2f25",
  Бор: "#8a6650",
  "Цайвар бор": "#c3a288",
  "Саарал цэнхэр": "#6f8794",
  "Цагаан, хар хөх судал": "repeating-linear-gradient(45deg, #fff 0 4px, #1f2a4d 4px 8px)",
};

export function PurchasePanel({ product, sizes, variants }: Props) {
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | null>(null);
  const colors = [...new Set(variants.map((v) => v.color))].filter(Boolean);
  const colorStock = (c: string) => variants.filter((v) => v.color === c).reduce((n, v) => n + v.stock, 0);
  const [color, setColor] = useState(() => colors.find((c) => colorStock(c) > 0) ?? colors[0] ?? "");
  const [sizeError, setSizeError] = useState(false);
  const groupRef = useRef<HTMLFieldSetElement>(null);
  const errorId = useId();
  // Each panel needs its own radio groups: Next keeps earlier product pages
  // mounted but hidden, and same-named radios would uncheck each other.
  const groupId = useId();
  const { lines } = useCart();
  const needsSize = sizes.length > 0;
  const inCart = lines.filter((l) => l.id === product.id).reduce((n, l) => n + l.quantity, 0);
  const soldOut = product.stock <= 0;
  /** Count for one size in the chosen colour; the product total when not tracked separately. */
  const stockOf = (s: string) => {
    const own = variants.filter((v) => v.size === s && v.color === color);
    return own.length > 0 ? own.reduce((n, v) => n + v.stock, 0) : product.stock;
  };
  const sizeInCart = size ? lines.filter((l) => l.id === product.id && l.size === size).reduce((n, l) => n + l.quantity, 0) : 0;
  const left = Math.min(product.stock - inCart, size ? stockOf(size) - sizeInCart : product.stock);
  const sizeFull = size !== null && !soldOut && left <= 0;
  const room = Math.max(1, Math.min(left, 99));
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
      full={sizeFull}
    />
  );

  return (
    <>
      {colors.length > 0 && !soldOut ? (
        <fieldset className="mb-5">
          <legend className="mb-3 text-sm font-semibold text-muted">
            Өнгө: <span className="text-text">{color}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <label key={c} className="relative">
                <input
                  type="radio"
                  name={`${groupId}-color`}
                  value={c}
                  checked={color === c}
                  disabled={colorStock(c) <= 0}
                  onChange={() => {
                    setColor(c);
                    setSize(null);
                    setQty(1);
                  }}
                  className="peer sr-only"
                />
                <span className={cx(chip, "gap-2.5 pl-3 peer-checked:border-primary peer-checked:bg-primary-soft")}>
                  <span aria-hidden className="size-5 shrink-0 rounded-full border border-line-strong" style={{ background: swatch[c] }} />
                  {c}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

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
                  name={`${groupId}-size`}
                  value={s}
                  checked={size === s}
                  disabled={stockOf(s) <= 0}
                  onChange={() => {
                    setSize(s);
                    setQty(1);
                    setSizeError(false);
                  }}
                  className="peer sr-only"
                />
                <span
                  className={cx(
                    chip,
                    "tnum min-w-16 flex-col justify-center py-1.5 leading-tight",
                    "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-checked:[&>small]:text-on-primary",
                    sizeError && "border-danger/70",
                  )}
                >
                  {s}
                  <small className="text-xs font-normal text-muted">{stockOf(s) > 0 ? `${stockOf(s)}ш` : "Дууссан"}</small>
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

      <div className="flex flex-wrap items-start gap-3">
        {!soldOut ? (
          <QuantityStepper key={`${color}-${size}`} value={quantity} max={room} onChange={setQty} label="Тоо ширхэг" />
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
