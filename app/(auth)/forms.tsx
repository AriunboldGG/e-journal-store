"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { FormMessage, PasswordField, SubmitButton, TextField } from "@/components/forms/fields";
import type { FormState } from "@/lib/validation";
import { requestPasswordReset, resetPassword, signIn, signUp } from "./actions";

const idle: FormState = { status: "idle" };

function useNext() {
  const next = useSearchParams().get("next") ?? "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "";
}

export function SignInForm() {
  const [state, action] = useActionState(signIn, idle);
  const next = useNext();
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage status={state.status} message={state.message} />
      <TextField
        label="И-мэйл"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <div>
        <PasswordField label="Нууц үг" name="password" autoComplete="current-password" required error={state.errors?.password} />
        <Link href="/forgot-password" className="link mt-3 inline-block text-sm">
          Нууц үгээ мартсан уу?
        </Link>
      </div>
      <SubmitButton pendingText="Нэвтэрч байна…">Нэвтрэх</SubmitButton>
      <p className="text-center text-muted">
        Бүртгэлгүй юу?{" "}
        <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="link">
          Бүртгүүлэх
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState(signUp, idle);
  const next = useNext();
  if (state.status === "success") {
    return (
      <div className="space-y-5">
        <FormMessage status="success" message={state.message} />
        <p className="text-muted">Захидал ирээгүй бол спам хавтсаа шалгана уу.</p>
        <Link href="/signin" className="btn btn-secondary w-full">
          Нэвтрэх хуудас руу буцах
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage status={state.status} message={state.message} />
      <TextField label="Овог нэр" name="fullName" autoComplete="name" required defaultValue={state.values?.fullName} error={state.errors?.fullName} />
      <TextField
        label="И-мэйл"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <TextField
        label="Утасны дугаар"
        name="phone"
        type="tel"
        autoComplete="tel-national"
        inputMode="tel"
        placeholder="9911 2233"
        required
        defaultValue={state.values?.phone}
        error={state.errors?.phone}
        hint="8 оронтой дугаар"
      />
      <PasswordField label="Нууц үг" name="password" autoComplete="new-password" required error={state.errors?.password} hint="Дор хаяж 8 тэмдэгт" />
      <SubmitButton pendingText="Бүртгэж байна…">Бүртгүүлэх</SubmitButton>
      <p className="text-center text-muted">
        Бүртгэлтэй юу?{" "}
        <Link href={next ? `/signin?next=${encodeURIComponent(next)}` : "/signin"} className="link">
          Нэвтрэх
        </Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(requestPasswordReset, idle);
  if (state.status === "success") return <FormMessage status="success" message={state.message} />;
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage status={state.status} message={state.message} />
      <TextField
        label="И-мэйл"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <SubmitButton pendingText="Илгээж байна…">Сэргээх холбоос илгээх</SubmitButton>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState(resetPassword, idle);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage status={state.status} message={state.message} />
      <PasswordField label="Шинэ нууц үг" name="password" autoComplete="new-password" required error={state.errors?.password} hint="Дор хаяж 8 тэмдэгт" />
      <PasswordField label="Шинэ нууц үгээ давтах" name="confirm" id="f-confirm" autoComplete="new-password" required error={state.errors?.confirm} />
      <SubmitButton pendingText="Хадгалж байна…">Нууц үг солих</SubmitButton>
    </form>
  );
}
