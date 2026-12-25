import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { AppSection, Categories, ClosingCta, Faq, Featured, HowItWorks } from "@/components/home/sections";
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
  const heroProduct = featured.find((p) => p.slug === "urt-puujin-kurtik-shar") ?? featured[0] ?? everything[0];
  const heroExtra = everything.find((p) => p.slug === "mur-nii-tsunkh-shar") ?? everything[1];

  const cover: Record<string, { image: string; count: number }> = {};
  for (const c of categories) {
    const items = everything.filter((p) => p.category_slug === c.slug);
    const pick = items.find((p) => p.is_featured) ?? items[0];
    cover[c.slug] = { image: pick?.images[0]?.url ?? "", count: items.length };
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
      {heroProduct && heroExtra ? <Hero product={heroProduct} extra={heroExtra} /> : null}
      <Categories categories={categories} cover={cover} />
      <Featured products={featured} />
      <HowItWorks />
      <AppSection />
      <Faq />
      <ClosingCta />
    </>
  );
}
