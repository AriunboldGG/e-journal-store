"use server";

import { headers } from "next/headers";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { contactSchema, fieldErrors, type FormState } from "@/lib/validation";

// Basic per-IP limit: 3 messages per 10 minutes. In-memory, so per server instance.
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 3;
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Hidden field real visitors never fill in.
  if (String(formData.get("company") ?? "") !== "") {
    return { status: "success", message: "Баярлалаа. Таны зурвасыг хүлээн авлаа." };
  }

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };

  if (!isSupabaseConfigured) {
    return {
      status: "error",
      message: "Зурвас илгээх систем одоогоор ажиллахгүй байна. Утсаар эсвэл и-мэйлээр холбогдоно уу.",
      values,
    };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (limited(ip)) {
    return { status: "error", message: "Хэт олон зурвас илгээлээ. 10 минутын дараа дахин оролдоно уу.", values };
  }

  const { error } = await createPublicClient().from("contact_messages").insert(parsed.data);
  if (error) return { status: "error", message: "Зурвас илгээж чадсангүй. Дахин оролдоно уу.", values };

  return { status: "success", message: "Баярлалаа. Таны зурвасыг хүлээн авлаа. Бид удахгүй холбогдоно." };
}
