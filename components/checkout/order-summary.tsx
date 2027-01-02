"use client";

import Image from "next/image";
import { ReceiptText } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/components/cart/cart-provider";

/** The cart as a ruled ledger page on white paper. */
export function OrderSummary() {
  const { lines, subtotal } = useCart();
  return (
    <aside className="paper-card p-5 sm:p-6 lg:sticky lg:top-28" aria-labelledby="order-summary">
      <h2 id="order-summary" className="flex items-center gap-2 font-display text-lg font-medium">
        <ReceiptText size={20} className="shrink-0 text-primary-text" aria-hidden />
        Таны захиалга
      </h2>
      <ul className="ruled mt-4">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-3 py-3">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-[10px] bg-paper-2">
              <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-[0.9375rem] leading-snug">{l.name}</span>
              <span className="tnum text-sm text-paper-muted">
                {l.size ? `${l.size} · ` : ""}
                {l.quantity} × {formatPrice(l.price)}
              </span>
            </span>
            <span className="tnum shrink-0 font-medium">{formatPrice(l.price * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="ruled mt-2 border-t-2 border-paper-ink/80">
        <div className="flex justify-between py-3">
          <dt className="text-paper-muted">Барааны дүн</dt>
          <dd className="tnum">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-paper-muted">Хүргэлт</dt>
          {/* TODO(owner): delivery fee policy is unknown. */}
          <dd className="text-right text-paper-muted">Ажилтан мэдэгдэнэ</dd>
        </div>
        <div className="flex items-baseline justify-between py-4">
          <dt className="font-semibold">Нийт</dt>
          <dd className="tnum font-display text-2xl font-medium">{formatPrice(subtotal)}</dd>
        </div>
      </dl>
    </aside>
  );
}
