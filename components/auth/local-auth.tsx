"use client";

/*
 * Sign-up, sign-in and profile forms for the frontend-only demo.
 * Same fields, validation and messages as the Supabase forms in app/(auth)/forms.tsx,
 * but accounts are stored in this browser (lib/local/store.ts).
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import { Info, LogOut, Package, UserRound } from "lucide-react";
import { FormMessage, PasswordField, SubmitButton, TextField } from "@/components/forms/fields";
import { fieldErrors, profileSchema, signInSchema, signUpSchema, type FormState } from "@/lib/validation";
import { signInLocal, signOutLocal, signUpLocal, updateProfileLocal, useLocalAccount, type LocalUser } from "@/lib/local/store";
import { AccountMenu } from "@/components/layout/account-menu";

const idle: FormState = { status: "idle" };

function useNext(fallback = "/account") {
  const next = useSearchParams().get("next") ?? "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export function DemoNotice({ children }: { children?: React.ReactNode }) {
  return (
    <p className="flex gap-2.5 rounded-[12px] border border-line bg-surface-2 px-4 py-3 text-sm text-muted">
      <Info size={18} className="mt-0.5 shrink-0 text-primary-text" aria-hidden />
      <span>{children ?? "Туршилтын хувилбар: бүртгэл, захиалга зөвхөн энэ хөтөч дээр хадгалагдана."}</span>
    </p>
  );
}

/** Sends a signed-in visitor on to where they were going. */
function useRedirectWhenSignedIn(to: string) {
  const router = useRouter();
  const { user, ready } = useLocalAccount();
  useEffect(() => {
    if (ready && user) router.replace(to);
  }, [ready, user, router, to]);
}

export function LocalSignInForm() {
  const next = useNext();
  useRedirectWhenSignedIn(next);
  const [state, action] = useActionState(async (_: FormState, fd: FormData): Promise<FormState> => {
    const values = { email: String(fd.get("email") ?? ""), password: String(fd.get("password") ?? "") };
    const parsed = signInSchema.safeParse(values);
    if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values: { email: values.email } };
    const res = await signInLocal(parsed.data.email, parsed.data.password);
    if (!res.ok) return { status: "error", message: "И-мэйл эсвэл нууц үг буруу байна.", values: { email: values.email } };
    return { status: "success" };
  }, idle);

  return (
    <form action={action} className="space-y-5" noValidate>
      <DemoNotice />
      <FormMessage status={state.status === "success" ? "idle" : state.status} message={state.message} />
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
        <Link href="/forgot-password" className="link mt-3 inline-flex min-h-10 items-center text-sm">
          Нууц үгээ мартсан уу?
        </Link>
      </div>
      <SubmitButton pendingText="Нэвтэрч байна…">Нэвтрэх</SubmitButton>
      <p className="text-center text-muted">
        Бүртгэлгүй юу?{" "}
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="link">
          Бүртгүүлэх
        </Link>
      </p>
    </form>
  );
}

export function LocalSignUpForm() {
  const next = useNext();
  useRedirectWhenSignedIn(next);
  const [state, action] = useActionState(async (_: FormState, fd: FormData): Promise<FormState> => {
    const values = {
      fullName: String(fd.get("fullName") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      password: String(fd.get("password") ?? ""),
    };
    const keep = { fullName: values.fullName, email: values.email, phone: values.phone };
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values: keep };
    const res = await signUpLocal(parsed.data);
    if (!res.ok) {
      // Same wording whether or not the email exists, as on the real backend.
      return { status: "error", message: "Бүртгэл үүсгэж чадсангүй. Өмнө нь бүртгүүлсэн бол нэвтэрнэ үү.", values: keep };
    }
    return { status: "success" };
  }, idle);

  return (
    <form action={action} className="space-y-5" noValidate>
      <DemoNotice />
      <FormMessage status={state.status === "success" ? "idle" : state.status} message={state.message} />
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
        <Link href={`/signin?next=${encodeURIComponent(next)}`} className="link">
          Нэвтрэх
        </Link>
      </p>
    </form>
  );
}

export function LocalForgotNotice() {
  return (
    <div className="space-y-5">
      <DemoNotice>
        Туршилтын хувилбарт и-мэйл илгээгдэхгүй. Нууц үгээ мартсан бол шинээр бүртгүүлнэ үү. Сервер холбогдсоны дараа сэргээх холбоос и-мэйлээр ирнэ.
      </DemoNotice>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/signup" className="btn btn-primary">
          Бүртгүүлэх
        </Link>
        <Link href="/signin" className="btn btn-secondary">
          Нэвтрэх
        </Link>
      </div>
    </div>
  );
}

export function LocalProfileForm({ user }: { user: LocalUser }) {
  const [state, action] = useActionState(async (_: FormState, fd: FormData): Promise<FormState> => {
    const values = { fullName: String(fd.get("fullName") ?? ""), phone: String(fd.get("phone") ?? "") };
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
    updateProfileLocal(user.id, parsed.data);
    return { status: "success", message: "Мэдээлэл хадгалагдлаа." };
  }, idle);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage status={state.status} message={state.message} />
      <TextField label="Овог нэр" name="fullName" autoComplete="name" defaultValue={state.values?.fullName ?? user.fullName} error={state.errors?.fullName} required />
      <TextField
        label="Утасны дугаар"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        defaultValue={state.values?.phone ?? user.phone}
        error={state.errors?.phone}
        required
      />
      <TextField label="И-мэйл" name="email-readonly" type="email" value={user.email} readOnly disabled hint="И-мэйл хаягийг солих боломжгүй." />
      <SubmitButton pendingText="Хадгалж байна…" className="sm:w-auto">
        Хадгалах
      </SubmitButton>
    </form>
  );
}

/* -------------------------------------------------------------- header --- */

/** Desktop header: Нэвтрэх / Бүртгүүлэх, or the account menu once signed in. */
export function LocalHeaderAccount() {
  const { user, ready } = useLocalAccount();
  const router = useRouter();
  if (!ready) return <span className="block h-11 w-[13.5rem]" aria-hidden />;
  if (user) {
    return (
      <AccountMenu
        name={user.fullName}
        onSignOut={() => {
          signOutLocal();
          router.push("/");
        }}
      />
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <Link href="/signin" className="btn btn-ghost btn-sm px-4">
        Нэвтрэх
      </Link>
      <Link href="/signup" className="btn btn-primary btn-sm px-4">
        Бүртгүүлэх
      </Link>
    </div>
  );
}

/** Mobile menu: the same actions, full width. */
export function LocalMobileAccount() {
  const { user, ready } = useLocalAccount();
  const router = useRouter();
  if (!ready) return <div className="h-12 rounded-full bg-surface-2" aria-hidden />;
  if (!user) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <Link href="/signin" className="btn btn-secondary">
          Нэвтрэх
        </Link>
        <Link href="/signup" className="btn btn-primary">
          Бүртгүүлэх
        </Link>
      </div>
    );
  }
  return (
    <div className="panel p-4">
      <p className="flex items-center gap-2 text-muted">
        <UserRound size={18} aria-hidden />
        <span className="truncate">{user.fullName}</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/account" className="btn btn-secondary btn-sm">
          <UserRound size={16} aria-hidden /> Миний бүртгэл
        </Link>
        <Link href="/account#orders" className="btn btn-secondary btn-sm">
          <Package size={16} aria-hidden /> Захиалгууд
        </Link>
        <button
          type="button"
          onClick={() => {
            signOutLocal();
            router.push("/");
          }}
          className="btn btn-ghost btn-sm col-span-2 border border-line"
        >
          <LogOut size={16} aria-hidden /> Гарах
        </button>
      </div>
    </div>
  );
}
