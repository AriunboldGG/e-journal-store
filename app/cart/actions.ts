"use server";

import { z } from "zod";
import { getCartSnapshot } from "@/lib/data/catalog";

const ids = z.array(z.uuid()).max(50);

/** Current price and stock for the given cart lines. */
export async function refreshCart(input: string[]) {
  const parsed = ids.safeParse(input);
  if (!parsed.success) return [];
  const rows = await getCartSnapshot(parsed.data);
  return rows.map(({ id, name, price, stock }) => ({ id, name, price, stock }));
}
