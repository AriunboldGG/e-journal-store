import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { OrderDetail, StatusPill } from "@/components/account/order-detail";
import { getCurrentUser } from "@/lib/auth";
import { getMyOrder } from "@/lib/data/orders";
import { isSupabaseConfigured } from "@/lib/env";
import { LocalOrderPage } from "@/components/account/local-account";

export const metadata: Metadata = { title: "Захиалгын дэлгэрэнгүй", robots: { index: false } };

export default function OrderPage({ params }: PageProps<"/account/orders/[orderNumber]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <Link href="/account#orders" className="inline-flex min-h-11 items-center gap-1 pt-4 text-muted hover:text-text sm:pt-8">
        <ChevronLeft size={18} aria-hidden /> Миний захиалгууд
      </Link>
      <Suspense fallback={<div className="skeleton mt-6 h-96 rounded-[20px]" />}>
        {isSupabaseConfigured ? <OrderContent params={params} /> : <LocalOrderContent params={params} />}
      </Suspense>
    </div>
  );
}

async function LocalOrderContent({ params }: { params: PageProps<"/account/orders/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  if (!/^TD-\d{6}$/.test(orderNumber)) notFound();
  return (
    <>
      <h1 className="tnum pb-4 pt-4 font-display text-[2rem] font-medium tracking-[-0.03em] sm:text-4xl">{orderNumber}</h1>
      <LocalOrderPage orderNumber={orderNumber} />
    </>
  );
}

async function OrderContent({ params }: { params: PageProps<"/account/orders/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  if (!(await getCurrentUser())) redirect(`/signin?next=/account/orders/${encodeURIComponent(orderNumber)}`);
  const order = await getMyOrder(orderNumber);
  if (!order) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center gap-4 pb-8 pt-4">
        <h1 className="tnum font-display text-[2rem] font-medium tracking-[-0.03em] sm:text-4xl">{order.order_number}</h1>
        <StatusPill status={order.status} />
      </div>
      <OrderDetail order={order} />
    </>
  );
}
