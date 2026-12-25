import Link from "next/link";
import { UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";
import { AccountMenu } from "./account-menu";

export function SignInLink() {
  return (
    <Link href="/signin" className="btn btn-secondary btn-sm px-4">
      Нэвтрэх
    </Link>
  );
}

/** Desktop header: sign-in button or the account menu. */
export async function AccountSlot() {
  const user = await getCurrentUser();
  return user ? <AccountMenu name={user.name} /> : <SignInLink />;
}

/** Mobile menu: account links. */
export async function MobileAccountLinks() {
  const user = await getCurrentUser();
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
        <span className="truncate">{user.name}</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/account" className="btn btn-secondary btn-sm">
          Миний бүртгэл
        </Link>
        <form action={signOut}>
          <button type="submit" className="btn btn-ghost btn-sm w-full border border-line">
            Гарах
          </button>
        </form>
      </div>
    </div>
  );
}
