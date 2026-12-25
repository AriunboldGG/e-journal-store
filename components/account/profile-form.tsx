"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton, TextField } from "@/components/forms/fields";
import { updateProfile } from "@/app/account/actions";
import type { FormState } from "@/lib/validation";

export function ProfileForm({ fullName, phone, email }: { fullName: string; phone: string; email: string }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfile, { status: "idle" });
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage status={state.status} message={state.message} />
      <TextField label="Овог нэр" name="fullName" autoComplete="name" defaultValue={state.values?.fullName ?? fullName} error={state.errors?.fullName} required />
      <TextField
        label="Утасны дугаар"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        defaultValue={state.values?.phone ?? phone}
        error={state.errors?.phone}
        required
      />
      <TextField label="И-мэйл" name="email-readonly" type="email" value={email} readOnly disabled hint="И-мэйл хаягийг солих боломжгүй." />
      <SubmitButton pendingText="Хадгалж байна…" className="sm:w-auto">
        Хадгалах
      </SubmitButton>
    </form>
  );
}
