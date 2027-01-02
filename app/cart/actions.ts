"use server";

import { z } from "zod";
import { getCartSnapshot } from "@/lib/data/catalog";
import { productId } from "@/lib/validation";

const ids = z.array(productId).max(50);

/** Current price and stock for the given cart lines. */
export async function refreshCart(input: string[]) {
  // Throw on bad input: an empty answer would tell the cart that nothing exists.
  const rows = await getCartSnapshot(ids.parse(input));
  return rows.map(({ id, name, price, stock }) => ({ id, name, price, stock }));
}
