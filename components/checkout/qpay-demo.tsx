"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CheckCircle2, Clock, Loader2, QrCode, Smartphone } from "lucide-react";
import { useRequireLocalUser } from "@/components/account/local-account";
import { DemoNotice } from "@/components/auth/local-auth";
import { formatPrice } from "@/lib/format";
import { cancelOrderLocal, markPaidLocal } from "@/lib/local/store";
import { QPAY_INVOICE_MINUTES, demoQpayBanks, demoQrText } from "@/lib/qpay";

/** Each visit gets a fresh invoice, as with QPay, so the clock starts on open. */
function useCountdown() {
  const [end] = useState(() => Date.now() + QPAY_INVOICE_MINUTES * 60_000);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, end - now);
  const mm = String(Math.floor(left / 60_000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, "0");
  return { left, label: `${mm}:${ss}` };
}

export function QpayDemo({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const { user, orders, ready } = useRequireLocalUser(`/checkout/pay/${orderNumber}`);
  const order = orders.find((o) => o.order_number === orderNumber);
  const [qr, setQr] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [bankNote, setBankNote] = useState<string | null>(null);

  useEffect(() => {
    if (!order) return;
    // Always black on white, whatever the theme, so every bank app can scan it.
    const css = getComputedStyle(document.documentElement);
    QRCode.toDataURL(demoQrText(order.order_number, order.total), {
      margin: 1,
      width: 480,
      color: { dark: css.getPropertyValue("--qr-ink").trim() || "#000000", light: css.getPropertyValue("--qr-bg").trim() || "#ffffff" },
    }).then(setQr, () => setQr(null));
  }, [order]);

  if (!ready || !user) return <div className="skeleton h-[32rem] rounded-[20px]" role="status" aria-label="Ачаалж байна" />;
  if (!order) {
    return (
      <div className="panel mx-auto max-w-lg px-6 py-14 text-center">
        <p className="font-display text-xl font-medium">Захиалга олдсонгүй</p>
        <Link href="/account#orders" className="btn btn-secondary mt-7">
          Миний захиалгууд
        </Link>
      </div>
    );
  }
  if (order.payment_status === "paid" || order.status === "cancelled") {
    return (
      <div className="panel mx-auto max-w-lg px-6 py-14 text-center">
        <p className="font-display text-xl font-medium">
          {order.payment_status === "paid" ? "Энэ захиалгын төлбөр төлөгдсөн байна." : "Энэ захиалга цуцлагдсан байна."}
        </p>
        <Link href={`/account/orders/${order.order_number}`} className="btn btn-secondary mt-7">
          Захиалга харах
        </Link>
      </div>
    );
  }

  return <QpayInvoice order={order} qr={qr} checking={checking} bankNote={bankNote} onBank={setBankNote} onCheck={check} onCancel={cancel} />;

  function check() {
    if (!order) return;
    setChecking(true);
    // DEMO: a real integration asks the server, which asks QPay (/v2/payment/check).
    setTimeout(() => {
      markPaidLocal(order.order_number);
      router.replace(`/checkout/success/${order.order_number}`);
    }, 1200);
  }

  function cancel() {
    if (!order) return;
    cancelOrderLocal(order.order_number);
    router.replace(`/account/orders/${order.order_number}`);
  }
}

function QpayInvoice({
  order,
  qr,
  checking,
  bankNote,
  onBank,
  onCheck,
  onCancel,
}: {
  order: { order_number: string; total: number };
  qr: string | null;
  checking: boolean;
  bankNote: string | null;
  onBank: (name: string) => void;
  onCheck: () => void;
  onCancel: () => void;
}) {
  const { left, label } = useCountdown();
  const expired = left === 0;

  return (
    <div className="space-y-6">
      <DemoNotice>
        Туршилтын QPay: QR код болон банкны жагсаалт жишээ. Бодит төлбөр хийгдэхгүй. Жинхэнэ QPay-г сервер холбогдсоны дараа
        идэвхжүүлнэ.
      </DemoNotice>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <section className="paper-card p-5 text-center sm:p-7" aria-labelledby="qpay-heading">
          <div className="flex items-center justify-between text-left">
            <h2 id="qpay-heading" className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.02em]">
              <QrCode size={20} className="shrink-0 text-primary-text" aria-hidden />
              QPay
            </h2>
            <span className="tnum inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1 text-sm">
              <Clock size={15} aria-hidden />
              <span aria-label={`Үлдсэн хугацаа ${label}`}>{expired ? "Хугацаа дууссан" : label}</span>
            </span>
          </div>
          <p className="mt-5 text-sm text-paper-muted">Төлөх дүн</p>
          <p className="tnum font-display text-4xl font-medium tracking-[-0.02em]">{formatPrice(order.total)}</p>
          <p className="tnum mt-1 text-sm text-paper-muted">Захиалга {order.order_number}</p>

          <div className="relative mx-auto mt-6 aspect-square w-full max-w-[280px] overflow-hidden rounded-[16px] border border-paper-line bg-qr-bg">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element -- generated data URL, nothing to optimize
              <img src={qr} alt={`${order.order_number} захиалгын QPay QR код (жишээ)`} className={expired ? "opacity-20" : undefined} />
            ) : (
              <div className="skeleton absolute inset-3" />
            )}
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-paper-muted">Жишээ QR код</p>

          <ol className="mt-6 space-y-2 text-left text-[0.9375rem]">
            {["Банкны аппаа нээнэ.", "QPay хэсгээс QR кодыг уншуулна.", "Төлбөрөө баталгаажуулаад доорх товчийг дарна."].map((t, i) => (
              <li key={t} className="flex gap-3">
                <span className="tnum grid size-6 shrink-0 place-items-center rounded-full bg-paper-ink text-xs font-semibold text-paper">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>

          <button type="button" onClick={onCheck} disabled={checking || expired} className="btn btn-ink mt-6 w-full">
            {checking ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <CheckCircle2 size={18} aria-hidden />}
            {checking ? "Шалгаж байна…" : "Төлбөр шалгах"}
          </button>
          <p className="mt-2 text-xs text-paper-muted">Туршилт: товч дарахад төлбөр төлөгдсөн гэж тэмдэглэнэ.</p>
        </section>

        {/* On a phone the QR cannot be scanned from the same screen, so bank apps come first. */}
        <section className="panel order-first p-5 sm:p-6 lg:order-none" aria-labelledby="banks-heading">
          <h2 id="banks-heading" className="flex items-center gap-2 font-display text-lg font-medium">
            <Smartphone size={20} className="text-primary-text" aria-hidden />
            Банкны аппаар төлөх
          </h2>
          <p className="mt-2 text-muted">Утсаараа орж байгаа бол банкаа сонгоход апп шууд нээгдэнэ.</p>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {demoQpayBanks.map((b) => (
              <li key={b.name}>
                <button
                  type="button"
                  onClick={() => onBank(b.name)}
                  disabled={expired}
                  className="flex min-h-14 w-full items-center gap-3 rounded-[14px] border border-line bg-surface-2 px-3 py-2 text-left text-sm transition-colors hover:border-line-strong disabled:opacity-50"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-deep text-[0.6875rem] font-bold text-on-brand" aria-hidden>
                    {b.short}
                  </span>
                  <span className="min-w-0 break-words leading-snug [hyphens:auto]" lang="mn">{b.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">Жагсаалт жишээ. Бодит жагсаалтыг QPay нэхэмжлэх бүрт ирүүлнэ.</p>
          {bankNote ? (
            <p role="status" className="mt-4 rounded-[12px] border border-line bg-surface-2 px-4 py-3 text-sm">
              Туршилтын хувилбарт «{bankNote}» апп нээгдэхгүй. QR кодыг ашиглах эсвэл «Төлбөр шалгах» товчийг дарна уу.
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
            <Link href={`/account/orders/${order.order_number}`} className="btn btn-secondary btn-sm">
              Дараа төлөх
            </Link>
            <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm border border-line">
              Захиалга цуцлах
            </button>
          </div>
          {expired ? (
            <p className="mt-4 text-sm text-warn">Нэхэмжлэхийн хугацаа дууссан. Хуудсаа дахин ачаалж шинэ QR код аваарай.</p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
