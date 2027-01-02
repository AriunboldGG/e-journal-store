import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, ListChecks } from "lucide-react";
import { OrderDetail } from "@/components/account/order-detail";
import { getCurrentUser } from "@/lib/auth";
import { getMyOrder } from "@/lib/data/orders";
import { nextStep } from "@/lib/payment";
import { isSupabaseConfigured } from "@/lib/env";
import { LocalSuccess } from "@/components/checkout/local-success";

export const metadata: Metadata = { title: "Захиалга хүлээн авлаа", robots: { index: false } };

export default function SuccessPage({ params }: PageProps<"/checkout/success/[orderNumber]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <Suspense fallback={<div className="skeleton mt-10 h-96 rounded-[20px]" />}>
        {isSupabaseConfigured ? <Confirmation params={params} /> : <LocalConfirmation params={params} />}
      </Suspense>
    </div>
  );
}

async function LocalConfirmation({ params }: { params: PageProps<"/checkout/success/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  if (!/^TD-\d{6}$/.test(orderNumber)) notFound();
  return <LocalSuccess orderNumber={orderNumber} />;
}

async function Confirmation({ params }: { params: PageProps<"/checkout/success/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=/checkout/success/${encodeURIComponent(orderNumber)}`);
  const order = await getMyOrder(orderNumber);
  if (!order) notFound();
  return (
    <>
      <div className="pb-8 pt-6 sm:pt-10">
        <CheckCircle2 size={40} className="text-ok" aria-hidden />
        <h1 className="mt-4 font-display text-[2rem] font-medium leading-tight tracking-[-0.03em] sm:text-5xl">
          Захиалга хүлээн авлаа
        </h1>
        <p className="mt-3 text-lg">
          Захиалгын дугаар: <span className="tnum font-semibold text-primary-text">{order.order_number}</span>
        </p>
        <div className="panel mt-6 max-w-2xl border-primary/40 bg-primary/5 p-5">
          <p className="flex items-center gap-2 font-medium">
            <ListChecks size={18} className="shrink-0 text-primary-text" aria-hidden />
            Дараагийн алхам
          </p>
          <p className="mt-1 text-muted">{nextStep(order.payment_method, order.payment_status === "paid")}</p>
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
