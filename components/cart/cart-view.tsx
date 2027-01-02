"use client";

import Link from "next/link";
import { AlertTriangle, ReceiptText, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { useCart } from "./cart-provider";
import { CartLines } from "./cart-lines";
import { useCartSync } from "./use-cart-sync";

export function CartView() {
  const { lines, subtotal, count, hydrated } = useCart();
  const { changed } = useCartSync();

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]" role="status" aria-label="Ачаалж байна">
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-28" />
          ))}
        </div>
        <div className="skeleton h-64 rounded-[20px]" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="panel mx-auto flex max-w-lg flex-col items-center px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full border border-line bg-surface-2">
          <ShoppingBag size={26} className="text-muted" aria-hidden />
        </span>
        <p className="mt-5 font-display text-xl font-medium">Таны сагс хоосон байна</p>
        <p className="mt-2 text-muted">Хэрэгтэй бараагаа сонгоод сагсандаа нэмээрэй.</p>
        <Link href="/products" className="btn btn-primary mt-7">
          Бүтээгдэхүүн үзэх
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        {changed.length > 0 ? (
          <div role="alert" className="mb-4 flex gap-3 rounded-[16px] border border-warn/40 bg-warn/10 p-4">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-warn" aria-hidden />
            <p>
              Үнэ эсвэл үлдэгдэл өөрчлөгдсөн тул сагсыг шинэчиллээ: <span className="text-muted">{changed.join(", ")}</span>
            </p>
          </div>
        ) : null}
        <CartLines />
      </div>
      <aside className="paper-card p-6 lg:sticky lg:top-28" aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="flex items-center gap-2 font-display text-lg font-medium">
          <ReceiptText size={20} className="shrink-0 text-primary-text" aria-hidden />
          Захиалгын дүн
        </h2>
        <dl className="ruled mt-4">
          <div className="flex justify-between py-3">
            <dt className="text-paper-muted">Бараа</dt>
            <dd className="tnum">{count} ширхэг</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-paper-muted">Барааны дүн</dt>
            <dd className="tnum">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-paper-muted">Хүргэлт</dt>
            {/* TODO(owner): delivery fee policy is unknown. */}
            <dd className="text-right text-paper-muted">Захиалга баталгаажуулахад мэдэгдэнэ</dd>
          </div>
          <div className="flex items-baseline justify-between py-4">
            <dt className="font-semibold">Нийт</dt>
            <dd className="tnum font-display text-2xl font-medium">{formatPrice(subtotal)}</dd>
          </div>
        </dl>
        <Link
          href="/checkout"
          aria-disabled={lines.length === 0}
          className={`btn btn-primary mt-2 w-full ${lines.length === 0 ? "pointer-events-none opacity-50" : ""}`}
        >
          Захиалах
        </Link>
        <Link href="/products" className="btn btn-ink mt-3 w-full">
          Дэлгүүр хэсэх
        </Link>
      </aside>
    </div>
  );
}
