"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChevronRight, LogOut, Package, QrCode } from "lucide-react";
import { DemoNotice, LocalProfileForm } from "@/components/auth/local-auth";
import { OrderDetail, OrderThumb, PaymentPill, StatusPill } from "@/components/account/order-detail";
import { formatDate, formatPrice } from "@/lib/format";
import { isSigningOut, signOutLocal, useLocalAccount, type LocalOrder } from "@/lib/local/store";

const isHistory = (o: LocalOrder) => o.status === "completed" || o.status === "cancelled";

/** Sends visitors who are not signed in to sign-in, then back here. */
export function useRequireLocalUser(next: string) {
  const router = useRouter();
  const account = useLocalAccount();
  useEffect(() => {
    if (account.ready && !account.user && !isSigningOut()) router.replace(`/signin?next=${encodeURIComponent(next)}`);
  }, [account.ready, account.user, router, next]);
  return account;
}

export function LocalAccount() {
  const router = useRouter();
  const { user, orders, ready } = useRequireLocalUser("/account");
  if (!ready || !user) return <div className="skeleton h-96 rounded-[20px]" role="status" aria-label="Ачаалж байна" />;

  const active = orders.filter((o) => !isHistory(o));
  const history = orders.filter(isHistory);
  const spent = orders.filter((o) => o.payment_status === "paid").reduce((n, o) => n + o.total, 0);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[380px_1fr]">
      <div className="space-y-6">
        <section className="panel p-5 sm:p-6" aria-labelledby="profile-heading">
          <h2 id="profile-heading" className="font-display text-lg font-medium">
            Хувийн мэдээлэл
          </h2>
          <div className="mt-5">
            <LocalProfileForm key={user.id} user={user} />
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <button
              type="button"
              onClick={() => {
                signOutLocal();
                router.push("/");
              }}
              className="btn btn-ghost btn-sm border border-line"
            >
              <LogOut size={16} aria-hidden /> Гарах
            </button>
          </div>
        </section>
        <DemoNotice />
      </div>

      <div id="orders" className="scroll-mt-28 space-y-10">
        <dl className="grid grid-cols-3 gap-3">
          {[
            ["Нийт захиалга", String(orders.length)],
            ["Идэвхтэй", String(active.length)],
            ["Төлсөн дүн", formatPrice(spent)],
          ].map(([label, value]) => (
            <div key={label} className="panel px-4 py-4">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="tnum mt-1 font-display text-xl font-medium sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>

        <OrderList
          id="active-heading"
          title="Миний захиалгууд"
          orders={active}
          empty={
            <div className="panel flex flex-col items-center px-6 py-14 text-center">
              <Package size={28} className="text-muted" aria-hidden />
              <p className="mt-4 font-medium">Идэвхтэй захиалга алга.</p>
              <p className="mt-1 text-muted">Захиалга өгмөгц энд харагдана.</p>
              <Link href="/products" className="btn btn-primary mt-6">
                Бүтээгдэхүүн үзэх
              </Link>
            </div>
          }
        />

        <OrderList
          id="history-heading"
          title="Захиалгын түүх"
          orders={history}
          empty={<p className="panel px-5 py-6 text-muted">Хүргэгдсэн болон цуцлагдсан захиалга энд харагдана.</p>}
        />
      </div>
    </div>
  );
}

function OrderList({ id, title, orders, empty }: { id: string; title: string; orders: LocalOrder[]; empty: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-lg font-medium">
        {title}
      </h2>
      <div className="mt-4">
        {orders.length === 0 ? (
          empty
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-[20px] border border-line">
            {orders.map((o) => (
              <li key={o.id} className="bg-surface">
                <Link
                  href={`/account/orders/${o.order_number}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-surface-2"
                >
                  <span className="flex -space-x-3" aria-hidden>
                    {o.items.slice(0, 3).map((i, idx) => (i.image ? <OrderThumb key={idx} src={i.image} /> : null))}
                  </span>
                  <span className="min-w-0">
                    <span className="tnum block font-semibold">{o.order_number}</span>
                    <span className="tnum text-sm text-muted">
                      {formatDate(o.created_at)} · {o.items.reduce((n, i) => n + i.quantity, 0)} бараа
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    <StatusPill status={o.status} />
                    <PaymentPill status={o.payment_status} />
                  </span>
                  <span className="ml-auto flex items-center gap-2">
                    <span className="tnum font-medium">{formatPrice(o.total)}</span>
                    <ChevronRight size={18} className="text-muted" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function LocalOrderPage({ orderNumber }: { orderNumber: string }) {
  const { user, orders, ready } = useRequireLocalUser(`/account/orders/${orderNumber}`);
  if (!ready || !user) return <div className="skeleton h-96 rounded-[20px]" role="status" aria-label="Ачаалж байна" />;
  const order = orders.find((o) => o.order_number === orderNumber);
  if (!order) {
    return (
      <div className="panel mx-auto max-w-lg px-6 py-14 text-center">
        <p className="font-display text-xl font-medium">Захиалга олдсонгүй</p>
        <p className="mt-2 text-muted">Энэ дугаартай захиалга таны бүртгэлд алга.</p>
        <Link href="/account#orders" className="btn btn-secondary mt-7">
          Миний захиалгууд
        </Link>
      </div>
    );
  }
  const canPay = order.payment_method === "qpay" && order.payment_status === "unpaid" && order.status !== "cancelled";
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 pb-8">
        <StatusPill status={order.status} />
        {canPay ? (
          <Link href={`/checkout/pay/${order.order_number}`} className="btn btn-primary btn-sm ml-auto">
            <QrCode size={18} aria-hidden /> QPay-ээр төлөх
          </Link>
        ) : null}
      </div>
      <OrderDetail order={order} />
      <Link href="/account#orders" className="btn btn-secondary mt-8">
        Бүх захиалга
      </Link>
    </>
  );
}
