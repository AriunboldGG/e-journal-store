import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/forms/auth-shell";
import { LocalForgotNotice } from "@/components/auth/local-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { ForgotForm } from "../forms";

export const metadata: Metadata = { title: "Нууц үг сэргээх", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Нууц үг сэргээх"
      intro={isSupabaseConfigured ? "Бүртгэлтэй и-мэйлээ оруулна уу. Бид нууц үг солих холбоос илгээнэ." : "Туршилтын хувилбарт нууц үг сэргээх и-мэйл илгээгдэхгүй."}
      footer={
        <Link href="/signin" className="link">
          Нэвтрэх хуудас руу буцах
        </Link>
      }
    >
      {isSupabaseConfigured ? <ForgotForm /> : <LocalForgotNotice />}
    </AuthShell>
  );
}
