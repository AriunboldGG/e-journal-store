import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { getAllProductSlugs, getProductBySlug, getRelatedProducts } from "@/lib/data/catalog";
import { Gallery } from "@/components/product/gallery";
import { Price, discountPercent } from "@/components/product/price";
import { StockBadge } from "@/components/product/stock-badge";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductCard, toCartInput } from "@/components/product/product-card";
import { site } from "@/lib/site";
import { seasonLabel } from "@/lib/data/types";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Бүтээгдэхүүн олдсонгүй" };
  return {
    title: product.name,
    description: product.short_description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.short_description,
      url: `/products/${product.slug}`,
      type: "website",
    },
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  // URL data is read inside Suspense so navigations show the skeleton instantly
  // while the (cached) product resolves.
  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-24 sm:px-8 md:pb-0">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div aria-busy="true" aria-label="Ачаалж байна">
      <div className="flex min-h-11 items-center gap-2 pt-4 sm:pt-8">
        <div className="skeleton h-4 w-28 rounded-full" />
        <div className="skeleton h-4 w-20 rounded-full" />
      </div>
      <div className="mt-2 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-10 lg:gap-14">
        <div>
          <div className="skeleton aspect-square rounded-[var(--radius-panel)]" />
          <div className="mt-3 flex gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton size-20 rounded-[12px] sm:size-28" />
            ))}
          </div>
        </div>
        <div className="space-y-4 md:pt-2 lg:pt-4">
          <div className="skeleton h-9 w-4/5 rounded-[10px]" />
          <div className="skeleton h-5 w-3/5 rounded-full" />
          <div className="skeleton mt-7 h-10 w-40 rounded-[10px]" />
          <div className="skeleton h-6 w-48 rounded-full" />
          <div className="skeleton mt-8 h-40 rounded-[16px]" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product);
  const off = discountPercent(product.price, product.compare_at_price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    category: product.category_name,
    ...(product.sizes.length > 0 ? { size: product.sizes } : {}),
    image: product.images.map((i) => new URL(i.url, site.url).toString()),
    offers: {
      "@type": "Offer",
      url: new URL(`/products/${product.slug}`, site.url).toString(),
      priceCurrency: "MNT",
      price: product.price,
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: site.company },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output is safe once "<" is escaped.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Замын мөр" className="pt-4 sm:pt-8">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
          <li>
            <Link href="/products" className="inline-flex min-h-11 items-center hover:text-text">
              Бүтээгдэхүүн
            </Link>
          </li>
          <li aria-hidden>
            <ChevronRight size={16} />
          </li>
          <li>
            <Link
              href={`/products?category=${product.category_slug}`}
              className="inline-flex min-h-11 items-center hover:text-text"
            >
              {product.category_name}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="mt-2 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-10 lg:gap-14">
        <Gallery images={product.images} name={product.name} />

        <div className="md:pt-2 lg:pt-4">
          <h1 className="font-display text-[1.75rem] font-medium leading-[1.15] tracking-[-0.025em] sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-4 text-lg text-muted">{product.short_description}</p>

          <div className="mt-7 flex flex-wrap items-end gap-x-4 gap-y-2">
            <Price price={product.price} compareAt={product.compare_at_price} size="lg" tone="dark" />
            {off ? (
              <span className="tnum mb-1.5 rounded-full bg-accent px-2.5 py-1 text-sm font-semibold text-accent-ink">
                −{off}%
              </span>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <StockBadge stock={product.stock} tone="dark" showCount />
            <span className="rounded-full border border-line px-3 py-1 text-sm text-muted">{seasonLabel[product.season]}</span>
          </div>

          <div className="mt-8">
            <PurchasePanel product={toCartInput(product)} sizes={product.sizes} />
          </div>

          <div className="mt-10 border-t border-line pt-8">
            <h2 className="font-display text-lg font-medium">Тайлбар</h2>
            <p className="mt-3 max-w-[65ch] text-text/90">{product.description}</p>
          </div>

          {product.specs.length > 0 ? (
            <div className="mt-8">
              <h2 className="font-display text-lg font-medium">Үзүүлэлт</h2>
              <dl className="mt-3 divide-y divide-line rounded-[16px] border border-line">
                {product.specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 px-4 py-3">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="tnum">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related" className="mt-20">
          <h2 id="related" className="font-display text-2xl font-medium tracking-[-0.02em]">
            Төстэй бүтээгдэхүүн
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
