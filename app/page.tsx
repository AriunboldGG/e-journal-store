import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { AppSection, Categories, Faq, Featured, HowItWorks } from "@/components/home/sections";
import { getAllProducts, getCategories, getFeaturedProducts } from "@/lib/data/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [categories, featured, everything] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getAllProducts(),
  ]);
  // Four strong photos from different categories; featured products fill any gap.
  const picks = ["402540241248", "542550613132", "540150705038", "476169460544"]
    .map((slug) => everything.find((p) => p.slug === slug))
    .filter((p) => p !== undefined);
  const heroProducts = picks.length === 4 ? picks : featured.slice(0, 4);

  const counts: Record<string, number> = {};
  for (const p of everything) {
    if (p.category_slug) counts[p.category_slug] = (counts[p.category_slug] ?? 0) + 1;
  }

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.company,
    alternateName: site.name,
    url: site.url,
    email: site.email,
    telephone: site.phone,
    address: { "@type": "PostalAddress", addressLocality: "Улаанбаатар", addressRegion: "Сүхбаатар дүүрэг", addressCountry: "MN" },
    sameAs: [site.facebook],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />
      <Hero products={heroProducts} />
      <Categories categories={categories} counts={counts} />
      <Featured products={featured} />
      <HowItWorks />
      <AppSection />
      <Faq />
    </>
  );
}
