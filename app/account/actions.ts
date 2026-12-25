"use server";

import { getCurrentUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, profileSchema, type FormState } from "@/lib/validation";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { fullName: String(formData.get("fullName") ?? ""), phone: String(formData.get("phone") ?? "") };
  if (!isSupabaseConfigured) return { status: "error", message: "Бүртгэл одоогоор ажиллахгүй байна.", values };
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "Дахин нэвтэрнэ үү.", values };

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, phone: parsed.data.phone })
    .eq("id", user.id);
  if (error) return { status: "error", message: "Хадгалж чадсангүй. Дахин оролдоно уу.", values };
  await supabase.auth.updateUser({ data: { full_name: parsed.data.fullName, phone: parsed.data.phone } });
  return { status: "success", message: "Хадгаллаа.", values: { fullName: parsed.data.fullName, phone: parsed.data.phone } };
}
