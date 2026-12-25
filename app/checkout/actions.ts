"use server";

import { updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { getCartSnapshot } from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { checkoutSchema, fieldErrors, type CheckoutInput } from "@/lib/validation";

export type PlaceOrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; message: string; errors?: Record<string, string>; stock?: Array<{ id: string; stock: number }> };

export async function placeOrder(input: CheckoutInput): Promise<PlaceOrderResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: "Онлайн захиалга одоогоор ажиллахгүй байна. Утсаар захиалга өгнө үү." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Захиалга өгөхийн тулд дахин нэвтэрнэ үү." };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Мэдээллээ шалгана уу.", errors: fieldErrors(parsed.error) };
  }
  const d = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("place_order", {
    p_items: d.items.map((i) => ({ product_id: i.productId, size: i.size ?? null, quantity: i.quantity })),
    p_full_name: d.fullName,
    p_phone: d.phone,
    p_district: d.district,
    p_address: d.address,
    p_note: d.note,
    p_payment_method: d.paymentMethod,
    p_idempotency_key: d.idempotencyKey,
  });

  if (error) {
    if (error.message.startsWith("OUT_OF_STOCK") || error.message.startsWith("UNAVAILABLE")) {
      // Prices and stock are recalculated on the server; send back the truth.
      const fresh = await getCartSnapshot(d.items.map((i) => i.productId));
      return {
        ok: false,
        message: "Зарим барааны үлдэгдэл хүрэлцэхгүй байна. Сагсаа шинэчиллээ, шалгаад дахин захиална уу.",
        stock: d.items.map((i) => ({ id: i.productId, stock: fresh.find((f) => f.id === i.productId)?.stock ?? 0 })),
      };
    }
    return { ok: false, message: "Захиалга үүсгэж чадсангүй. Дахин оролдоно уу." };
  }

  updateTag("products");
  return { ok: true, orderNumber: String(data) };
}
