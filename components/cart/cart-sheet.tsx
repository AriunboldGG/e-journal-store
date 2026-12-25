"use client";

import Link from "next/link";
import { Dialog } from "radix-ui";
import { ShoppingBag, X } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { useCart } from "./cart-provider";
import { CartLines } from "./cart-lines";

export function CartSheet() {
  const { isOpen, setOpen, lines, subtotal, count, lastRemoved } = useCart();
  const close = () => setOpen(false);
  const empty = lines.length === 0;

  return (
    <Dialog.Root open={isOpen} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-50 bg-overlay" />
        <Dialog.Content
          className="sheet-right fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-bg shadow-[-24px_0_64px_-24px_var(--shadow-soft)] focus:outline-none"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Dialog.Title className="font-display text-lg font-medium">
              Сагс {count > 0 ? <span className="tnum text-muted">({count})</span> : null}
            </Dialog.Title>
            <Dialog.Close className="icon-btn" aria-label="Сагсыг хаах">
              <X size={22} aria-hidden />
            </Dialog.Close>
          </div>

          {empty && !lastRemoved ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
              <span className="grid size-16 place-items-center rounded-full border border-line bg-surface">
                <ShoppingBag size={26} className="text-muted" aria-hidden />
              </span>
              <p className="font-medium">Таны сагс хоосон байна.</p>
              <p className="text-muted">Хэрэгтэй бараагаа сонгоод сагсандаа нэмээрэй.</p>
              <Link href="/products" onClick={close} className="btn btn-primary mt-2">
                Бүтээгдэхүүн үзэх
              </Link>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-5 pt-3">
                <CartLines onNavigate={close} />
              </div>
              <div className="border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-muted">Барааны дүн</span>
                  <span className="tnum font-display text-xl font-medium">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-sm text-muted">Хүргэлтийн төлбөрийг захиалга баталгаажуулахад тооцно.</p>
                <div className="mt-4 grid gap-3">
                  <Link
                    href="/checkout"
                    onClick={close}
                    aria-disabled={empty}
                    className={`btn btn-primary w-full ${empty ? "pointer-events-none opacity-50" : ""}`}
                  >
                    Захиалах
                  </Link>
                  <Link href="/cart" onClick={close} className="btn btn-secondary w-full">
                    Сагс харах
                  </Link>
                </div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
