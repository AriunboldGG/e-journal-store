import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ruler } from "lucide-react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Price } from "@/components/product/price";
import { StockBadge } from "@/components/product/stock-badge";
import { toCartInput } from "@/components/product/product-card";
import type { Product } from "@/lib/data/types";
import { formatPrice } from "@/lib/format";

/** Two-tone headline, one sentence, two actions; real catalog cards on the right. */
export function Hero({ product, extra }: { product: Product; extra: Product }) {
  const image = product.images[0];
  const previewLines = [
    { name: product.name, detail: product.sizes.includes("M") ? "M" : product.sizes[0], qty: 1, price: product.price },
    { name: extra.name, detail: extra.sizes[0], qty: 1, price: extra.price },
  ];
  const previewTotal = previewLines.reduce((n, l) => n + l.qty * l.price, 0);

  return (
    <section className="relative mx-auto grid max-w-[1200px] items-center overflow-x-clip lg:overflow-visible gap-12 px-5 pb-16 pt-8 sm:px-8 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28 lg:pt-20">
      <div className="relative z-10">
        <h1 className="font-display text-[2.5rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]">
          Гэр бүлийн хувцас, гутал <span className="text-accent">нэг дороос</span>
        </h1>
        <span className="double-rule mt-7" aria-hidden />
        <p className="mt-7 max-w-[34rem] text-lg text-muted sm:text-xl">
          Эмэгтэй, эрэгтэй, хүүхдийн хувцас, гутал, цүнх. Улирлаа сонгоод, хэмжээ, үлдэгдлийг шууд хараад онлайнаар захиална.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Link href="/products" className="btn btn-primary">
            Бүтээгдэхүүн үзэх
            <ArrowRight size={18} aria-hidden />
          </Link>
          <Link href="/about" className="btn btn-secondary">
            Бидний тухай
          </Link>
        </div>
      </div>

      {/* Overlapping white cards: a real product and a cart preview built from it. */}
      <div className="relative mx-auto w-full max-w-[520px] lg:mx-0 lg:justify-self-end">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -z-0 size-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--glow-a)_0%,var(--glow-b)_38%,transparent_68%)] blur-2xl"
          aria-hidden
        />
        <div className="relative grid grid-cols-[minmax(0,1fr)] sm:block sm:h-[580px]">
          <article
            className="hero-card paper-card relative z-10 mx-auto w-[94%] overflow-hidden shadow-[0_30px_80px_-30px_var(--shadow)] sm:absolute sm:bottom-0 sm:left-0 sm:mx-0 sm:w-[62%]"
            style={{ ["--tilt" as string]: "-2deg", ["--delay" as string]: "80ms" }}
          >
            <div className="relative aspect-[4/3.6] bg-paper-2">
              {image ? (
                <Image src={image.url} alt={image.alt} fill priority sizes="(min-width: 640px) 330px, 90vw" className="object-cover object-[50%_30%]" />
              ) : null}
            </div>
            <div className="space-y-2 border-t border-paper-line p-4">
              <h2 className="text-base font-medium leading-snug">
                <Link href={`/products/${product.slug}`} className="hover:underline">
                  {product.name}
                </Link>
              </h2>
              <Price price={product.price} compareAt={product.compare_at_price} />
              <StockBadge stock={product.stock} showCount />
              {product.sizes.length > 0 ? (
                <Link href={`/products/${product.slug}`} className="btn btn-ink btn-sm mt-1 w-full">
                  <Ruler size={18} aria-hidden />
                  Сонгох
                </Link>
              ) : (
                <AddToCartButton product={toCartInput(product)} size="sm" className="mt-1 w-full" />
              )}
            </div>
          </article>

          <aside
            aria-label="Сагсны жишээ"
            className="hero-card paper-card relative z-20 mx-auto mt-5 w-[94%] p-5 shadow-[0_30px_70px_-24px_var(--shadow)] sm:absolute sm:right-0 sm:top-0 sm:mx-0 sm:mt-0 sm:w-[56%]"
            style={{ ["--tilt" as string]: "2.5deg", ["--delay" as string]: "260ms" }}
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-[0.9375rem] font-medium">Сагс</p>
              <p className="text-xs text-paper-muted">Жишээ</p>
            </div>
            <ul className="ruled mt-3 text-sm">
              {previewLines.map((l) => (
                <li key={l.name} className="flex items-start justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="line-clamp-1">{l.name}</span>
                    <span className="tnum text-paper-muted">
                      {l.detail ? `${l.detail} · ` : ""}
                      {l.qty} × {formatPrice(l.price)}
                    </span>
                  </span>
                  <span className="tnum shrink-0 font-medium">{formatPrice(l.qty * l.price)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-1 flex items-baseline justify-between border-t-2 border-paper-ink/80 pt-3">
              <span className="font-semibold">Нийт</span>
              <span className="tnum font-display text-xl font-medium">{formatPrice(previewTotal)}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
