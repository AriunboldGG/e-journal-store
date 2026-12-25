import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "./types";

const ORDER_SELECT =
  "id, order_number, status, full_name, phone, district, address, note, payment_method, payment_status, subtotal, delivery_fee, total, created_at, order_items(product_id, product_name, size, unit_price, quantity)";

type OrderRow = Omit<Order, "items"> & { order_items: Order["items"] | null };

const fromRow = (r: OrderRow): Order => ({ ...r, items: r.order_items ?? [] });

/** The signed-in user's orders, newest first. RLS limits rows to the owner. */
export async function getMyOrders(): Promise<Order[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`orders: ${error.message}`);
  return (data as unknown as OrderRow[]).map(fromRow);
}

export async function getMyOrder(orderNumber: string): Promise<Order | null> {
  const user = await getCurrentUser();
  if (!user || !/^TD-\d{6}$/.test(orderNumber)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("user_id", user.id)
    .eq("order_number", orderNumber)
    .maybeSingle();
  if (error) throw new Error(`order: ${error.message}`);
  return data ? fromRow(data as unknown as OrderRow) : null;
}

export async function getMyProfile(): Promise<{ fullName: string; phone: string } | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();
  return { fullName: data?.full_name || user.name, phone: data?.phone ?? "" };
}
