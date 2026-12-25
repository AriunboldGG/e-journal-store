import type { Metadata } from "next";
import { AuthShell } from "@/components/forms/auth-shell";
import { LocalForgotNotice } from "@/components/auth/local-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { ResetForm } from "../forms";

export const metadata: Metadata = { title: "Шинэ нууц үг", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Шинэ нууц үг" intro="Шинэ нууц үгээ хоёр удаа оруулна уу.">
      {isSupabaseConfigured ? <ResetForm /> : <LocalForgotNotice />}
    </AuthShell>
  );
}
