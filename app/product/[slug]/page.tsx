import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { getAllProductSlugs, getProductBySlug, getRelatedProducts } from "@/lib/data/catalog";
import { Gallery } from "@/components/product/gallery";
import { ProductFacts } from "@/components/product/product-facts";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductCard, toCartInput } from "@/components/product/product-card";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Бүтээгдэхүүн олдсонгүй" };
  return {
    title: product.name,
    description: product.short_description || `${product.name} — ${product.category_name}`,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.short_description || `${product.name} — ${product.category_name}`,
      url: `/product/${product.slug}`,
      type: "website",
    },
  };
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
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
          <div className="mt-7 grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-24 rounded-[16px]" />
            ))}
          </div>
          <div className="skeleton mt-8 h-40 rounded-[16px]" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.code || product.id,
    category: product.category_name,
    ...(product.sizes.length > 0 ? { size: product.sizes } : {}),
    image: product.images.map((i) => new URL(i.url, site.url).toString()),
    offers: {
      "@type": "Offer",
      url: new URL(`/product/${product.slug}`, site.url).toString(),
      priceCurrency: "MNT",
      price: product.price,
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: site.name },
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
          {product.short_description ? <p className="mt-4 text-lg text-muted">{product.short_description}</p> : null}

          <ProductFacts product={product} />

          <div className="mt-8">
            <PurchasePanel product={toCartInput(product)} sizes={product.sizes} variants={product.variants} />
          </div>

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
