import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, Package } from "lucide-react";
import { ProfileForm } from "@/components/account/profile-form";
import { StatusPill } from "@/components/account/order-detail";
import { LocalAccount } from "@/components/account/local-account";
import { getCurrentUser } from "@/lib/auth";
import { getMyOrders, getMyProfile } from "@/lib/data/orders";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate, formatPrice } from "@/lib/format";
import { signOut } from "@/app/(auth)/actions";

export const metadata: Metadata = { title: "Миний бүртгэл", robots: { index: false } };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <h1 className="pb-8 pt-6 font-display text-[2rem] font-medium tracking-[-0.03em] sm:pt-10 sm:text-5xl">Миний бүртгэл</h1>
      {isSupabaseConfigured ? (
        <Suspense fallback={<div className="skeleton h-96 rounded-[20px]" />}>
          <AccountContent searchParams={searchParams} />
        </Suspense>
      ) : (
        <LocalAccount />
      )}
    </div>
  );
}

async function AccountContent({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/account");
  const [profile, orders, sp] = await Promise.all([getMyProfile(), getMyOrders(), searchParams]);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[380px_1fr]">
      <section className="panel p-5 sm:p-6" aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="font-display text-lg font-medium">
          Хувийн мэдээлэл
        </h2>
        {sp.password === "updated" ? (
          <p role="status" className="mt-4 rounded-[12px] border border-accent/40 bg-accent/10 px-4 py-3">
            Нууц үг амжилттай солигдлоо.
          </p>
        ) : null}
        <div className="mt-5">
          <ProfileForm fullName={profile?.fullName ?? user.name} phone={profile?.phone ?? ""} email={user.email} />
        </div>
        <form action={signOut} className="mt-6 border-t border-line pt-5">
          <button type="submit" className="btn btn-ghost btn-sm border border-line">
            Гарах
          </button>
        </form>
      </section>

      <section id="orders" aria-labelledby="orders-heading" className="scroll-mt-28">
        <h2 id="orders-heading" className="font-display text-lg font-medium">
          Миний захиалгууд
        </h2>
        {orders.length === 0 ? (
          <div className="panel mt-4 flex flex-col items-center px-6 py-14 text-center">
            <Package size={28} className="text-muted" aria-hidden />
            <p className="mt-4 font-medium">Танд одоогоор захиалга алга.</p>
            <p className="mt-1 text-muted">Захиалга өгмөгц энд харагдана.</p>
            <Link href="/products" className="btn btn-primary mt-6">
              Бүтээгдэхүүн үзэх
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-[20px] border border-line">
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/account/orders/${o.order_number}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-surface px-5 py-4 transition-colors hover:bg-surface-2"
                >
                  <span className="tnum font-semibold">{o.order_number}</span>
                  <StatusPill status={o.status} />
                  <span className="tnum text-sm text-muted">{formatDate(o.created_at)}</span>
                  <span className="tnum ml-auto font-medium">{formatPrice(o.total)}</span>
                  <ChevronRight size={18} className="text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
