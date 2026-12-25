"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2, Undo2 } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { stockState } from "@/lib/data/types";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

/** Cart rows with quantity, remove and undo. Shared by the panel and /cart. */
export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { lines, setQuantity, remove, undoRemove, lastRemoved } = useCart();

  return (
    <div>
      {lastRemoved ? (
        <div
          role="status"
          className="mb-3 flex items-center justify-between gap-3 rounded-[12px] border border-line bg-surface-2 px-4 py-2"
        >
          <p className="min-w-0 truncate text-sm text-muted">
            <span className="text-text">{lastRemoved.name}</span>
            {lastRemoved.size ? ` (${lastRemoved.size})` : ""} хасагдлаа.
          </p>
          <button type="button" onClick={undoRemove} className="btn btn-ghost btn-sm shrink-0 px-3">
            <Undo2 size={16} aria-hidden />
            Буцаах
          </button>
        </div>
      ) : null}
      <ul className="divide-y divide-line">
        {lines.map((line) => {
          const low = stockState(line.stock) === "low";
          const otherSizes = lines
            .filter((o) => o.id === line.id && o.key !== line.key)
            .reduce((n, o) => n + o.quantity, 0);
          const max = Math.max(1, Math.min(line.stock - otherSizes, 99));
          return (
            <li key={line.key} className="flex gap-4 py-4">
              <Link
                href={`/products/${line.slug}`}
                onClick={onNavigate}
                className="relative size-20 shrink-0 overflow-hidden rounded-[12px] bg-paper sm:size-24"
              >
                <Image src={line.image} alt={line.alt} fill sizes="96px" className="object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/products/${line.slug}`}
                    onClick={onNavigate}
                    className="line-clamp-2 font-medium leading-snug hover:text-accent-strong"
                  >
                    {line.name}
                  </Link>
                  <p className="tnum shrink-0 font-semibold">{formatPrice(line.price * line.quantity)}</p>
                </div>
                <p className="tnum text-sm text-muted">
                  {line.size ? <span className="text-text">Хэмжээ: {line.size} · </span> : null}
                  {formatPrice(line.price)} / ширхэг
                  {low ? <span className="text-warn"> · {line.stock} үлдсэн</span> : null}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <QuantityStepper
                    size="sm"
                    value={line.quantity}
                    max={max}
                    onChange={(q) => setQuantity(line.key, q)}
                    label={`${line.name}${line.size ? `, ${line.size}` : ""}: тоо ширхэг`}
                  />
                  <button
                    type="button"
                    onClick={() => remove(line.key)}
                    className="icon-btn text-muted hover:text-text"
                    aria-label={`${line.name}${line.size ? ` (${line.size})` : ""}-г сагснаас хасах`}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
