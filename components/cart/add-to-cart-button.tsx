"use client";

import { Check, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/format";
import { useCart, type CartProductInput } from "./cart-provider";

type Props = {
  product: CartProductInput;
  quantity?: number;
  variant?: "ink" | "primary";
  size?: "sm" | "md";
  className?: string;
  /** Short label for tight spaces such as product cards. */
  compact?: boolean;
  /** Chosen size; null for one-size products. */
  chosenSize?: string | null;
  /** Called instead of adding when the product has sizes and none is chosen. */
  onMissingSize?: () => void;
  needsSize?: boolean;
  /** The chosen size has nothing left to add. */
  full?: boolean;
  /** A bare round "+" button styled by `className`; the label is read out only. */
  iconOnly?: boolean;
};

export function AddToCartButton({
  product,
  quantity = 1,
  variant = "ink",
  size = "md",
  className,
  compact = false,
  chosenSize = null,
  onMissingSize,
  needsSize = false,
  full: sizeFull = false,
  iconOnly = false,
}: Props) {
  const { add, lines, hydrated } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inCart = lines.filter((l) => l.id === product.id).reduce((n, l) => n + l.quantity, 0);
  const soldOut = product.stock <= 0;
  const full = hydrated && !soldOut && (sizeFull || inCart >= product.stock);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const label = soldOut
    ? "Дууссан"
    : added
      ? "Нэмэгдлээ"
      : full
        ? "Сагсанд бүгд орсон"
        : compact
          ? "Сагсанд"
          : "Сагсанд нэмэх";

  return (
    <button
      type="button"
      disabled={soldOut || full}
      onClick={() => {
        if (needsSize && !chosenSize) {
          onMissingSize?.();
          return;
        }
        const n = add(product, quantity, chosenSize);
        if (n > 0) {
          setAdded(true);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setAdded(false), 1600);
        }
      }}
      className={cx(
        iconOnly ? "disabled:opacity-60" : "btn",
        !iconOnly && (variant === "primary" ? "btn-primary" : "btn-ink"),
        !iconOnly && size === "sm" && "btn-sm",
        className,
      )}
      aria-label={(compact || iconOnly) && !soldOut ? `${product.name}: сагсанд нэмэх` : undefined}
    >
      {added || (iconOnly && full) ? (
        <Check size={18} aria-hidden />
      ) : soldOut ? null : iconOnly ? (
        <Plus size={22} aria-hidden />
      ) : (
        <ShoppingBag size={18} aria-hidden />
      )}
      <span aria-live="polite" className={iconOnly ? "sr-only" : undefined}>
        {label}
      </span>
    </button>
  );
}
