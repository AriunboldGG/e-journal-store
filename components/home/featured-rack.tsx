"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Price } from "@/components/product/price";
import { toCartInput } from "@/components/product/product-card";
import { StockBadge } from "@/components/product/stock-badge";
import type { Product } from "@/lib/data/types";
import { ScrollRow } from "./scroll-row";

/** Featured products on coat hangers; they swing as the row or page scrolls. */
export function FeaturedRack({
  id,
  title,
  action,
  products,
}: {
  id: string;
  title: ReactNode;
  action: ReactNode;
  products: Product[];
}) {
  return (
    <ScrollRow id={id} title={title} action={action} swing className="rack">
      {products.map((p) => (
        <li key={p.id}>
          <Hanger product={p} />
        </li>
      ))}
    </ScrollRow>
  );
}

const plus =
  "absolute -bottom-4 -right-3 z-10 grid size-12 place-items-center rounded-full border-2 border-bg bg-primary text-on-primary transition-[scale] duration-200 hover:scale-110";

// A slim metal hanger: a hook over the rail, one fine line for the shoulders
// and two narrow clips holding the card.
function CoatHanger() {
  return (
    <svg className="coat-hanger" viewBox="0 0 228 62" width="228" height="62" aria-hidden>
      <path d="M114 24 V19.5 C114 15 121 14.5 121 8 C121 1.5 108 1 107.5 8" />
      <path d="M114 24 C104 28 62 40 42 45 C32 47.5 33 52 42 52 H186 C195 52 196 47.5 186 45 C166 40 124 28 114 24" />
      <rect x="52" y="47" width="7" height="15" rx="2.5" />
      <rect x="169" y="47" width="7" height="15" rx="2.5" />
    </svg>
  );
}

function Hanger({ product }: { product: Product }) {
  const image = product.images[0];
  return (
    <div className="hanger">
      {/* The shop rail: one length per product, joined end to end. */}
      <span className="rail-bar" aria-hidden />
      {/* Everything below the rail swings from the hook. */}
      <div className="swing">
        <CoatHanger />
        <article className="paper-card relative -mt-1.5 !rounded-[14px] !border !border-line-strong p-2.5 shadow-[var(--shadow-lift)]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-paper-2">
            {image ? <Image src={image.url} alt={image.alt} fill sizes="240px" className="object-cover" /> : null}
          </div>
          {/* Room under the last line for the corner button. */}
          <div className="space-y-1 px-1 pb-6 pt-3">
            <h3 className="line-clamp-1 font-medium">
              <Link
                href={`/product/${product.slug}`}
                className="after:absolute after:inset-0 after:rounded-[14px]"
              >
                {product.name}
              </Link>
            </h3>
            <Price price={product.price} />
            <StockBadge stock={product.stock} showCount />
          </div>
          {product.stock <= 0 ? null : product.sizes.length > 0 ? (
            // Clothes need a size first, so the button leads to the product.
            <Link href={`/product/${product.slug}`} aria-label={`${product.name}: Сонгох`} className={plus}>
              <Plus size={22} aria-hidden />
            </Link>
          ) : (
            <AddToCartButton product={toCartInput(product)} iconOnly className={plus} />
          )}
        </article>
      </div>
    </div>
  );
}
