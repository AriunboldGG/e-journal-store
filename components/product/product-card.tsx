import Image from "next/image";
import Link from "next/link";
import { Ruler } from "lucide-react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import type { Product } from "@/lib/data/types";
import { Price, discountPercent } from "./price";
import { StockBadge } from "./stock-badge";

export function toCartInput(p: Product) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    stock: p.stock,
    image: p.images[0]?.url ?? "/icon.svg",
    alt: p.images[0]?.alt ?? p.name,
  };
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const image = product.images[0];
  const off = discountPercent(product.price, product.compare_at_price);
  return (
    <article className="paper-card group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 270px, (min-width: 1024px) 22vw, (min-width: 640px) 45vw, 46vw"
            className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        ) : null}
        {off ? (
          <span className="tnum absolute left-3 top-3 rounded-full bg-paper-ink px-2.5 py-1 text-xs font-semibold text-paper">
            −{off}%
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t border-paper-line px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
        <h3 className="line-clamp-2 min-h-[2.75em] text-[0.9375rem] font-medium leading-snug sm:text-base">
          <Link
            href={`/products/${product.slug}`}
            className="after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-[-3px] focus-visible:after:outline-paper-focus"
          >
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} compareAt={product.compare_at_price} />
        <StockBadge stock={product.stock} />
        <div className="relative z-10 mt-auto pt-1">
          {product.sizes.length > 0 && product.stock > 0 ? (
            // Clothes need a size first, so the card leads to the product page.
            <Link
              href={`/products/${product.slug}`}
              className="btn btn-ink btn-sm w-full px-3"
              aria-label={`${product.name}: хэмжээ сонгох`}
            >
              <Ruler size={18} aria-hidden />
              Хэмжээ сонгох
            </Link>
          ) : (
            <AddToCartButton product={toCartInput(product)} size="sm" compact className="w-full px-3" />
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[20px] bg-surface">
      <div className="skeleton aspect-[4/5] rounded-none" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-4 w-11/12" />
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-5 w-1/3" />
        <div className="skeleton h-11 w-full rounded-full" />
      </div>
    </div>
  );
}
