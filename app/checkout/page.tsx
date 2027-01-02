import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { TitleIcon } from "@/components/layout/title-icon";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { LocalCheckout } from "@/components/checkout/local-checkout";
import { placeOrder } from "./actions";
import { getCurrentUser } from "@/lib/auth";
import { getMyProfile } from "@/lib/data/orders";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Захиалах", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <h1 className="flex items-center gap-3 pb-8 pt-6 font-display text-[2rem] font-medium tracking-[-0.03em] sm:pt-10 sm:text-5xl">
        <TitleIcon icon={ClipboardCheck} />
        Захиалах
      </h1>
      {isSupabaseConfigured ? (
        <Suspense fallback={<div className="skeleton h-96 rounded-[20px]" />}>
          <SignedInCheckout />
        </Suspense>
      ) : (
        <LocalCheckout />
      )}
    </div>
  );
}

async function SignedInCheckout() {
  const user = await getCurrentUser();
  // The cart lives in the browser, so it is still there after signing in.
  if (!user) redirect("/signin?next=/checkout");
  const profile = await getMyProfile();
  return <CheckoutForm defaults={{ fullName: profile?.fullName ?? user.name, phone: profile?.phone ?? "" }} submit={placeOrder} />;
}
