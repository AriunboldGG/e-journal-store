"use client";

import { useActionState, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { FormMessage, SubmitButton, TextField } from "@/components/forms/fields";
import { sendContact } from "@/app/contact/actions";
import { site } from "@/lib/site";
import { contactSchema, fieldErrors, type FormState } from "@/lib/validation";

/**
 * With a backend: validated on the client, then saved by the server action.
 * Without one: validated, then handed to the visitor's email app, prefilled.
 */
export function ContactForm({ online }: { online: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(sendContact, { status: "idle" });
  const [local, setLocal] = useState<FormState>({ status: "idle" });
  const shown = online ? state : local;

  const onSubmitOffline = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      message: String(fd.get("message") ?? ""),
    };
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      setLocal({ status: "error", errors: fieldErrors(parsed.error), values });
      return;
    }
    const d = parsed.data;
    const body = `${d.message}\n\n${d.name}${d.phone ? `\nУтас: ${d.phone}` : ""}${d.email ? `\nИ-мэйл: ${d.email}` : ""}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Вэбсайтаас: ${d.name}`)}&body=${encodeURIComponent(body)}`;
    setLocal({
      status: "success",
      message: "Таны и-мэйл програм зурвастай нээгдлээ. «Илгээх» товчийг дарж дуусгана уу.",
      values,
    });
  };

  if (online && state.status === "success") {
    return <FormMessage status="success" message={state.message} />;
  }

  const v = shown.values;
  return (
    <form
      action={online ? action : undefined}
      onSubmit={online ? undefined : onSubmitOffline}
      className="space-y-5"
      noValidate
    >
      <FormMessage status={shown.status} message={shown.message} />
      <div className="hidden" aria-hidden>
        <label htmlFor="f-company">Компани</label>
        <input id="f-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <TextField label="Нэр" name="name" autoComplete="name" required defaultValue={v?.name} key={`n-${v?.name}`} error={shown.errors?.name} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Утас"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          defaultValue={v?.phone}
          key={`p-${v?.phone}`}
          error={shown.errors?.phone}
        />
        <TextField
          label="И-мэйл"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          defaultValue={v?.email}
          key={`e-${v?.email}`}
          error={shown.errors?.email}
        />
      </div>
      <p className="-mt-2 text-sm text-muted">Утас эсвэл и-мэйлийн аль нэгийг оруулна уу.</p>
      <div>
        <label htmlFor="f-message" className="label">
          Зурвас
        </label>
        <textarea
          id="f-message"
          name="message"
          rows={5}
          required
          defaultValue={v?.message}
          key={`m-${v?.message}`}
          className="field"
          aria-invalid={shown.errors?.message ? true : undefined}
          aria-describedby={shown.errors?.message ? "f-message-error" : undefined}
        />
        {shown.errors?.message ? (
          <p id="f-message-error" className="error-text">
            {shown.errors.message}
          </p>
        ) : null}
      </div>
      {online ? (
        <SubmitButton pendingText="Илгээж байна…" className="sm:w-auto">
          Илгээх
        </SubmitButton>
      ) : (
        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          <Mail size={18} aria-hidden />
          И-мэйлээр илгээх
        </button>
      )}
    </form>
  );
}
