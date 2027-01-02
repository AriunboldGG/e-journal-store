"use client";

import Link from "next/link";
import { CheckCircle2, ListChecks, QrCode } from "lucide-react";
import { useRequireLocalUser } from "@/components/account/local-account";
import { OrderDetail } from "@/components/account/order-detail";
import { nextStep } from "@/lib/payment";

export function LocalSuccess({ orderNumber }: { orderNumber: string }) {
  const { user, orders, ready } = useRequireLocalUser(`/checkout/success/${orderNumber}`);
  if (!ready || !user) return <div className="skeleton mt-10 h-96 rounded-[20px]" role="status" aria-label="Ачаалж байна" />;
  const order = orders.find((o) => o.order_number === orderNumber);
  if (!order) {
    return (
      <div className="panel mx-auto mt-10 max-w-lg px-6 py-14 text-center">
        <p className="font-display text-xl font-medium">Захиалга олдсонгүй</p>
        <Link href="/account#orders" className="btn btn-secondary mt-7">
          Миний захиалгууд
        </Link>
      </div>
    );
  }
  const paid = order.payment_status === "paid";
  const owesQpay = order.payment_method === "qpay" && !paid;
  return (
    <>
      <div className="pb-8 pt-6 sm:pt-10">
        <CheckCircle2 size={40} className="text-ok" aria-hidden />
        <h1 className="mt-4 font-display text-[2rem] font-medium leading-tight tracking-[-0.03em] sm:text-5xl">
          {paid ? "Төлбөр төлөгдлөө" : "Захиалга хүлээн авлаа"}
        </h1>
        <p className="mt-3 text-lg">
          Захиалгын дугаар: <span className="tnum font-semibold text-primary-text">{order.order_number}</span>
        </p>
        <div className="panel mt-6 max-w-2xl border-primary/40 bg-primary/5 p-5">
          <p className="flex items-center gap-2 font-medium">
            <ListChecks size={18} className="shrink-0 text-primary-text" aria-hidden />
            Дараагийн алхам
          </p>
          <p className="mt-1 text-muted">{nextStep(order.payment_method, paid)}</p>
          {owesQpay ? (
            <Link href={`/checkout/pay/${order.order_number}`} className="btn btn-primary btn-sm mt-4">
              <QrCode size={18} aria-hidden /> QPay-ээр төлөх
            </Link>
          ) : null}
        </div>
      </div>
      <OrderDetail order={order} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/account#orders" className="btn btn-secondary">
          Миний захиалгууд
        </Link>
        <Link href="/products" className="btn btn-ghost border border-line">
          Дэлгүүр хэсэх
        </Link>
      </div>
    </>
  );
}
