"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";

export function CartButton() {
  const { count, setOpen, bumpKey, hydrated } = useCart();
  const label = hydrated && count > 0 ? `Сагс, ${count} бараа` : "Сагс";
  return (
    <button type="button" onClick={() => setOpen(true)} className="icon-btn relative" aria-label={label}>
      <ShoppingBag size={22} aria-hidden />
      {hydrated && count > 0 ? (
        <span
          key={bumpKey}
          className="bump tnum absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-ink"
          aria-hidden
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </button>
  );
}
