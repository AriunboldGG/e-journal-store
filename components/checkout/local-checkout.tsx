"use client";

import { useRequireLocalUser } from "@/components/account/local-account";
import { DemoNotice } from "@/components/auth/local-auth";
import { placeOrderLocal } from "@/lib/local/store";
import { CheckoutForm, type SubmitOrder } from "./checkout-form";

/** Checkout for the frontend-only demo: sign-in required, order saved in this browser. */
export function LocalCheckout() {
  // The cart lives in the browser too, so it is still here after signing in.
  const { user, ready } = useRequireLocalUser("/checkout");
  if (!ready || !user) return <div className="skeleton h-96 rounded-[20px]" role="status" aria-label="Ачаалж байна" />;

  const submit: SubmitOrder = async (data, lines) => {
    const order = placeOrderLocal({
      userId: user.id,
      fullName: data.fullName,
      phone: data.phone,
      district: data.district,
      address: data.address,
      note: data.note,
      paymentMethod: data.paymentMethod,
      idempotencyKey: data.idempotencyKey,
      items: lines.map((l) => ({
        product_id: l.id,
        product_name: l.name,
        size: l.size,
        image: l.image,
        unit_price: l.price,
        quantity: l.quantity,
      })),
    });
    return {
      ok: true,
      orderNumber: order.order_number,
      href: order.payment_method === "qpay" ? `/checkout/pay/${order.order_number}` : `/checkout/success/${order.order_number}`,
    };
  };

  return (
    <div className="space-y-6">
      <DemoNotice>Туршилтын хувилбар: захиалга энэ хөтөч дээр хадгалагдана, бодит төлбөр хийгдэхгүй.</DemoNotice>
      <CheckoutForm defaults={{ fullName: user.fullName, phone: user.phone }} submit={submit} />
    </div>
  );
}
