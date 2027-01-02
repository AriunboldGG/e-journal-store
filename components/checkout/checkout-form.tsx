"use client";

import { Loader2, MapPin, UserRound, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { useCartSync } from "@/components/cart/use-cart-sync";
import { FormMessage, TextField } from "@/components/forms/fields";
import type { PlaceOrderResult } from "@/app/checkout/actions";
import { capitalName, regions } from "@/lib/locations";
import { paymentOptions } from "@/lib/payment";
import { checkoutSchema, fieldErrors, type CheckoutData } from "@/lib/validation";
import type { CartLine } from "@/components/cart/cart-provider";
import { OrderSummary } from "./order-summary";

type Defaults = { fullName: string; phone: string };

/** Places the order. Server action with Supabase, browser storage in the demo. */
export type SubmitOrder = (data: CheckoutData, lines: CartLine[]) => Promise<PlaceOrderResult & { href?: string }>;

export function CheckoutForm({ defaults, submit }: { defaults: Defaults; submit: SubmitOrder }) {
  const router = useRouter();
  const { lines, hydrated, clear, reconcile } = useCart();
  useCartSync();
  const [key] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [region, setRegion] = useState(capitalName);

  if (!hydrated) return <div className="skeleton h-96 rounded-[20px]" role="status" aria-label="Ачаалж байна" />;
  if (lines.length === 0 && !done) {
    return (
      <div className="panel mx-auto max-w-lg px-6 py-14 text-center">
        <p className="font-display text-xl font-medium">Сагс хоосон байна</p>
        <p className="mt-2 text-muted">Захиалахын өмнө бараагаа сагсандаа нэмнэ үү.</p>
        <Link href="/products" className="btn btn-primary mt-7">
          Бүтээгдэхүүн үзэх
        </Link>
      </div>
    );
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending || done) return;
    const fd = new FormData(e.currentTarget);
    const input = {
      fullName: String(fd.get("fullName") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      district: String(fd.get("district") ?? ""),
      address: String(fd.get("address") ?? ""),
      note: String(fd.get("note") ?? ""),
      paymentMethod: String(fd.get("paymentMethod") ?? ""),
      idempotencyKey: key,
      items: lines.map((l) => ({ productId: l.id, size: l.size, quantity: l.quantity })),
    };
    const parsed = checkoutSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setMessage("Мэдээллээ шалгана уу.");
      return;
    }
    setErrors({});
    setMessage(null);
    startTransition(async () => {
      const result = await submit(parsed.data, lines);
      if (result.ok) {
        setDone(true);
        clear();
        router.replace(result.href ?? `/checkout/success/${result.orderNumber}`);
        return;
      }
      setErrors(result.errors ?? {});
      setMessage(result.message);
      if (result.stock) {
        reconcile(
          result.stock.map((s) => {
            const line = lines.find((l) => l.id === s.id)!;
            return { id: s.id, stock: s.stock, price: line.price, name: line.name };
          }),
        );
      }
    });
  };

  const selectError = errors.district;
  const inCapital = region === capitalName;
  const areas = regions.find((r) => r.name === region)?.areas ?? [];
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
      <form onSubmit={onSubmit} noValidate className="panel space-y-6 p-5 sm:p-8" aria-busy={pending}>
        {message ? <FormMessage status="error" message={message} /> : null}
        <fieldset className="space-y-5">
          <legend className="flex items-center gap-2 font-display text-lg font-medium">
            <UserRound size={20} className="shrink-0 text-primary-text" aria-hidden />
            Хүлээн авагч
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Овог нэр" name="fullName" autoComplete="name" defaultValue={defaults.fullName} error={errors.fullName} required />
            <TextField
              label="Утасны дугаар"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              defaultValue={defaults.phone}
              placeholder="9911 2233"
              error={errors.phone}
              required
            />
          </div>
        </fieldset>
        <fieldset className="space-y-5">
          <legend className="flex items-center gap-2 font-display text-lg font-medium">
            <MapPin size={20} className="shrink-0 text-primary-text" aria-hidden />
            Хүргэлтийн хаяг
          </legend>
          <div>
            <label htmlFor="f-region" className="label">
              Хот / Аймаг
            </label>
            <select id="f-region" value={region} onChange={(e) => setRegion(e.target.value)} className="field" autoComplete="address-level1">
              {regions.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-district" className="label">
              {inCapital ? "Дүүрэг" : "Сум"}
            </label>
            <select
              key={region}
              id="f-district"
              name="district"
              defaultValue=""
              className="field"
              aria-invalid={selectError ? true : undefined}
              aria-describedby={selectError ? "f-district-error" : undefined}
              required
            >
              <option value="" disabled>
                {inCapital ? "Дүүргээ сонгоно уу" : "Сумаа сонгоно уу"}
              </option>
              {areas.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.name}
                </option>
              ))}
            </select>
            {selectError ? (
              <p id="f-district-error" className="error-text">
                {selectError}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="f-address" className="label">
              Хаяг
            </label>
            <textarea
              id="f-address"
              name="address"
              rows={3}
              autoComplete="street-address"
              placeholder={inCapital ? "Хороо, байр, орц, тоот" : "Баг, гудамж, байр, тоот"}
              className="field min-h-[96px]"
              aria-invalid={errors.address ? true : undefined}
              aria-describedby={errors.address ? "f-address-error" : undefined}
              required
            />
            {errors.address ? (
              <p id="f-address-error" className="error-text">
                {errors.address}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="f-note" className="label">
              Тэмдэглэл <span className="font-normal text-muted">(заавал биш)</span>
            </label>
            <textarea id="f-note" name="note" rows={2} className="field min-h-[80px]" placeholder="Жишээ нь: 18 цагаас хойш хүргэнэ үү" />
          </div>
        </fieldset>
        <fieldset>
          <legend className="flex items-center gap-2 font-display text-lg font-medium">
            <Wallet size={20} className="shrink-0 text-primary-text" aria-hidden />
            Төлбөр
          </legend>
          <div className="mt-4 grid gap-3">
            {paymentOptions.map((o, i) => (
              <label
                key={o.value}
                className="flex cursor-pointer gap-3 rounded-[16px] border border-line bg-surface-2 p-4 transition-colors hover:border-line-strong has-[:checked]:border-primary/70 has-[:checked]:bg-primary-soft"
              >
                <input type="radio" name="paymentMethod" value={o.value} defaultChecked={i === 0} className="check check-radio mt-0.5" />
                <span>
                  <span className="block font-medium">{o.label}</span>
                  <span className="mt-1 block text-sm text-muted">{o.description}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.paymentMethod ? <p className="error-text">{errors.paymentMethod}</p> : null}
        </fieldset>
        <button type="submit" disabled={pending || done} className="btn btn-primary w-full">
          {pending || done ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}
          {pending || done ? "Захиалга илгээж байна…" : "Захиалга баталгаажуулах"}
        </button>
        <p className="text-center text-sm text-muted">Үнэ, үлдэгдлийг захиалга өгөх үед дахин шалгана.</p>
      </form>
      <OrderSummary />
    </div>
  );
}
