"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { safeNext } from "@/lib/auth";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import {
  fieldErrors,
  forgotSchema,
  resetSchema,
  signInSchema,
  signUpSchema,
  type FormState,
} from "@/lib/validation";

const NOT_CONFIGURED: FormState = {
  status: "error",
  message: "Нэвтрэх систем хараахан тохируулагдаагүй байна. Түр хүлээгээд дахин оролдоно уу.",
};

async function origin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : site.url;
}

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: str(formData, "email") };
  if (!isSupabaseConfigured) return { ...NOT_CONFIGURED, values };

  const parsed = signInSchema.safeParse({ email: values.email, password: str(formData, "password") });
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const unconfirmed = error.code === "email_not_confirmed";
    return {
      status: "error",
      message: unconfirmed
        ? "И-мэйл хаягаа баталгаажуулаагүй байна. Ирсэн захидлын холбоос дээр дарна уу."
        : "И-мэйл эсвэл нууц үг буруу байна.",
      values,
    };
  }
  redirect(safeNext(str(formData, "next")));
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    fullName: str(formData, "fullName"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
  };
  if (!isSupabaseConfigured) return { ...NOT_CONFIGURED, values };

  const parsed = signUpSchema.safeParse({ ...values, password: str(formData, "password") });
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };

  const next = safeNext(str(formData, "next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName, phone: parsed.data.phone },
      emailRedirectTo: `${await origin()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (error && error.code === "weak_password") {
    return { status: "error", errors: { password: "Нууц үг хэт энгийн байна. Өөр нууц үг сонгоно уу." }, values };
  }
  if (error && error.status && error.status >= 500) {
    return { status: "error", message: "Бүртгэл үүсгэж чадсангүй. Дахин оролдоно уу.", values };
  }
  if (error && error.code === "over_email_send_rate_limit") {
    return { status: "error", message: "Хэт олон оролдлого хийлээ. Хэдэн минутын дараа дахин оролдоно уу.", values };
  }

  // Signed in straight away when email confirmation is off.
  if (!error && data.session) redirect(next);

  // Same answer whether or not the email was already registered.
  return {
    status: "success",
    message: `Бид ${parsed.data.email} хаяг руу баталгаажуулах холбоос илгээлээ. Холбоос дээр дарж бүртгэлээ идэвхжүүлнэ үү.`,
  };
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: str(formData, "email") };
  if (!isSupabaseConfigured) return { ...NOT_CONFIGURED, values };

  const parsed = forgotSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await origin()}/auth/confirm?next=/reset-password`,
  });
  // Never reveal whether the address exists.
  return {
    status: "success",
    message: "Хэрэв энэ хаягаар бүртгэл байгаа бол нууц үг сэргээх холбоос илгээгдлээ. И-мэйлээ шалгана уу.",
  };
}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_CONFIGURED;
  const parsed = resetSchema.safeParse({
    password: str(formData, "password"),
    confirm: str(formData, "confirm"),
  });
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { status: "error", message: "Холбоосын хугацаа дууссан байна. Дахин нууц үг сэргээх хүсэлт илгээнэ үү." };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return {
      status: "error",
      message:
        error.code === "same_password"
          ? "Шинэ нууц үг хуучнаасаа өөр байх ёстой."
          : "Нууц үгийг сольж чадсангүй. Дахин оролдоно уу.",
    };
  }
  redirect("/account?password=updated");
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
