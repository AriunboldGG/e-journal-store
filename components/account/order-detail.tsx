import Image from "next/image";
import type { Order } from "@/lib/data/types";
import { orderStatusLabel, paymentLabel, paymentStatusLabel } from "@/lib/data/types";
import { formatDate, formatPhone, formatPrice } from "@/lib/format";
import { formatArea } from "@/lib/locations";

export function StatusPill({ status }: { status: Order["status"] }) {
  const tone =
    status === "cancelled"
      ? "border-danger/40 text-danger"
      : status === "completed"
        ? "border-line-strong text-muted"
        : "border-accent/50 text-accent";
  return <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${tone}`}>{orderStatusLabel[status]}</span>;
}

export function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <section className="paper-card p-5 sm:p-6" aria-labelledby="items-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="items-heading" className="font-display text-lg font-medium">
            Бараа
          </h2>
          <p className="tnum text-sm text-paper-muted">{formatDate(order.created_at)}</p>
        </div>
        <ul className="ruled mt-4">
          {order.items.map((i, idx) => (
            <li key={`${i.product_id}-${i.size ?? ""}-${idx}`} className="flex items-center justify-between gap-4 py-3">
              <span className="flex min-w-0 items-center gap-3">
                {i.image ? <OrderThumb src={i.image} /> : null}
                <span className="min-w-0">
                  <span className="block leading-snug">{i.product_name}</span>
                  <span className="tnum text-sm text-paper-muted">
                    {i.size ? `Хэмжээ ${i.size} · ` : ""}
                    {i.quantity} × {formatPrice(i.unit_price)}
                  </span>
                </span>
              </span>
              <span className="tnum shrink-0 font-medium">{formatPrice(i.unit_price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="ruled mt-2 border-t-2 border-paper-ink/80">
          <div className="flex justify-between py-3">
            <dt className="text-paper-muted">Барааны дүн</dt>
            <dd className="tnum">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-paper-muted">Хүргэлт</dt>
            <dd className="tnum">{order.delivery_fee > 0 ? formatPrice(order.delivery_fee) : "Ажилтан мэдэгдэнэ"}</dd>
          </div>
          <div className="flex items-baseline justify-between py-4">
            <dt className="font-semibold">Нийт</dt>
            <dd className="tnum font-display text-2xl font-medium">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>
      <section className="panel p-5 sm:p-6" aria-labelledby="delivery-heading">
        <h2 id="delivery-heading" className="font-display text-lg font-medium">
          Хүргэлт ба төлбөр
        </h2>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="text-sm text-muted">Хүлээн авагч</dt>
            <dd>
              {order.full_name}, <span className="tnum">{formatPhone(order.phone)}</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Хаяг</dt>
            <dd>
              {formatArea(order.district)}, {order.address}
            </dd>
          </div>
          {order.note ? (
            <div>
              <dt className="text-sm text-muted">Тэмдэглэл</dt>
              <dd>{order.note}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-sm text-muted">Төлбөр</dt>
            <dd className="flex flex-wrap items-center gap-2">
              {paymentLabel[order.payment_method]}
              <PaymentPill status={order.payment_status ?? "unpaid"} />
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

export function PaymentPill({ status }: { status: Order["payment_status"] }) {
  const paid = status === "paid";
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-sm font-medium ${paid ? "border-accent/50 text-accent" : "border-warn/50 text-warn"}`}
    >
      {paymentStatusLabel[status]}
    </span>
  );
}

export function OrderThumb({ src }: { src: string }) {
  return (
    <span className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-paper-2">
      <Image src={src} alt="" fill sizes="48px" className="object-cover" />
    </span>
  );
}
