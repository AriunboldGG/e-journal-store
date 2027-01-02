"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "./cart-provider";

/** The visible "added to cart" response. Announced politely to screen readers. */
export function CartToast() {
  const { toast, setOpen } = useCart();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-40 flex justify-center px-4 md:bottom-6"
    >
      {toast ? (
        <div
          key={toast.id}
          className="toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-full border border-line-strong bg-surface py-2 pl-4 pr-2 shadow-[0_16px_40px_-12px_var(--shadow)]"
        >
          <CheckCircle2 size={20} className="shrink-0 text-ok" aria-hidden />
          <p className="text-[0.9375rem]">{toast.text}</p>
          {toast.action ? (
            <Link
              href={toast.action.href}
              onClick={() => setOpen(false)}
              className="btn btn-ghost btn-sm shrink-0 px-3 text-primary-text"
            >
              {toast.action.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
