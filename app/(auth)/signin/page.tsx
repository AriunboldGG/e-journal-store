import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/forms/auth-shell";
import { LocalSignInForm } from "@/components/auth/local-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { SignInForm } from "../forms";

export const metadata: Metadata = { title: "Нэвтрэх", robots: { index: false } };

export default function SignInPage() {
  return (
    <AuthShell title="Нэвтрэх" intro="Захиалгаа өгөх, түүхээ харахын тулд нэвтэрнэ үү.">
      {isSupabaseConfigured ? (
        <Suspense fallback={<div className="skeleton h-80" />}>
          <SignInForm />
        </Suspense>
      ) : (
        <Suspense fallback={<div className="skeleton h-80" />}>
          <LocalSignInForm />
        </Suspense>
      )}
    </AuthShell>
  );
}
