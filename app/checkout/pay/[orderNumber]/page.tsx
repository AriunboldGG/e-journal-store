import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QpayDemo } from "@/components/checkout/qpay-demo";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "QPay төлбөр", robots: { index: false } };

export default function PayPage({ params }: PageProps<"/checkout/pay/[orderNumber]">) {
  // TODO(backend): with Supabase connected, create a real QPay invoice on the server here.
  if (isSupabaseConfigured) notFound();
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <h1 className="pb-6 pt-6 font-display text-[2rem] font-medium tracking-[-0.03em] sm:pt-10 sm:text-5xl">Төлбөр төлөх</h1>
      <Suspense fallback={<div className="skeleton h-[32rem] rounded-[20px]" />}>
        <PayContent params={params} />
      </Suspense>
    </div>
  );
}

async function PayContent({ params }: { params: PageProps<"/checkout/pay/[orderNumber]">["params"] }) {
  const { orderNumber } = await params;
  if (!/^TD-\d{6}$/.test(orderNumber)) notFound();
  return <QpayDemo orderNumber={orderNumber} />;
}
