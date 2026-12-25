"use client";

import { useEffect, useRef, useState } from "react";
import { refreshCart } from "@/app/cart/actions";
import { useCart } from "./cart-provider";

/** On mount, brings cart prices and stock in line with the server. */
export function useCartSync() {
  const { lines, hydrated, reconcile } = useCart();
  const [changed, setChanged] = useState<string[]>([]);
  const done = useRef(false);

  useEffect(() => {
    if (!hydrated || done.current) return;
    done.current = true;
    const ids = lines.map((l) => l.id);
    if (ids.length === 0) return;
    refreshCart(ids)
      .then((fresh) => setChanged(reconcile(fresh)))
      .catch(() => {
        // Keep the stored cart; the server checks again at checkout.
      });
  }, [hydrated, lines, reconcile]);

  return { changed };
}
