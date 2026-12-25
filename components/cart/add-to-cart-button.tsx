"use client";

import { Check, ShoppingBag } from "lucide-react";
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
};

export function AddToCartButton({
  product,
  quantity = 1,
  variant = "ink",
  size = "md",
  className,
  compact = false,
}: Props) {
  const { add, lines, hydrated } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inCart = lines.find((l) => l.id === product.id)?.quantity ?? 0;
  const soldOut = product.stock <= 0;
  const full = hydrated && !soldOut && inCart >= product.stock;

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
        const n = add(product, quantity);
        if (n > 0) {
          setAdded(true);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setAdded(false), 1600);
        }
      }}
      className={cx(
        "btn",
        variant === "primary" ? "btn-primary" : "btn-ink",
        size === "sm" && "btn-sm",
        className,
      )}
      aria-label={compact && !soldOut ? `${product.name}: сагсанд нэмэх` : undefined}
    >
      {added ? (
        <Check size={18} aria-hidden />
      ) : soldOut ? null : (
        <ShoppingBag size={18} aria-hidden />
      )}
      <span aria-live="polite">{label}</span>
    </button>
  );
}
