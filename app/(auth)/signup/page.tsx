import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/forms/auth-shell";
import { LocalSignUpForm } from "@/components/auth/local-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { site } from "@/lib/site";
import { SignUpForm } from "../forms";

export const metadata: Metadata = { title: "Бүртгүүлэх", robots: { index: false } };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Бүртгүүлэх"
      intro="Бүртгэлтэй бол захиалгаа хянах, дараа дахин захиалахад амар."
      footer={
        <p className="text-sm">
          Бүртгүүлснээр та{" "}
          <a href={site.privacy} target="_blank" rel="noopener noreferrer" className="link">
            нууцлалын бодлогыг
          </a>{" "}
          хүлээн зөвшөөрч байна.
        </p>
      }
    >
      {isSupabaseConfigured ? (
        <Suspense fallback={<div className="skeleton h-[28rem]" />}>
          <SignUpForm />
        </Suspense>
      ) : (
        <Suspense fallback={<div className="skeleton h-[28rem]" />}>
          <LocalSignUpForm />
        </Suspense>
      )}
    </AuthShell>
  );
}
