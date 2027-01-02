import Link from "next/link";
import { ArrowRight, ChevronDown, LayoutGrid, Star } from "lucide-react";
import { AppPhone } from "./app-phone";
import { CategoryRow } from "./category-row";
import { FeaturedRack } from "./featured-rack";
import { Reveal } from "./reveal";
import { StoreLinks } from "@/components/layout/store-links";
import type { Category, Product } from "@/lib/data/types";
import { site } from "@/lib/site";

const sectionWrap = "mx-auto max-w-[1200px] px-5 sm:px-8";

export function Categories({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  return (
    <section aria-labelledby="cat-heading" className="py-12 sm:py-16">
      <CategoryRow
        id="cat-heading"
        title={
          <span className="flex items-center gap-2 whitespace-nowrap !font-light max-md:text-[clamp(1.125rem,6.2vw,1.875rem)] sm:gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-text max-[359px]:hidden sm:size-12">
              <LayoutGrid size={22} aria-hidden />
            </span>
            <span className="!font-light">
              Ангиллаар <span className="text-primary-text">хайх</span>
            </span>
          </span>
        }
        items={categories.map((c) => ({
          id: c.id,
          name: c.name,
          href: `/products?category=${c.slug}`,
          count: counts[c.slug] ?? 0,
        }))}
      />
    </section>
  );
}

export function Featured({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="featured-heading" className="py-16 sm:py-24">
      <FeaturedRack
        id="featured-heading"
        title={
          <span className="flex items-center gap-2 whitespace-nowrap !font-light max-md:text-[clamp(1.125rem,6.2vw,1.875rem)] sm:gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-text max-[359px]:hidden sm:size-12">
              <Star size={22} aria-hidden />
            </span>
            <span className="!font-light">
              Онцлох <span className="text-primary-text">бүтээгдэхүүн</span>
            </span>
          </span>
        }
        action={
          <Link
            href="/products"
            className="group inline-flex size-11 items-center justify-center gap-3 rounded-full border border-line-strong bg-surface font-medium transition-colors duration-200 hover:border-primary lg:w-auto lg:pl-5 lg:pr-1"
          >
            {/* Phones and tablets show the arrow alone, so it fits beside the title. */}
            <span className="max-lg:sr-only">Бүгдийг үзэх</span>
            <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-primary-text transition-colors duration-200 group-hover:bg-primary group-hover:text-on-primary">
              <ArrowRight size={18} className="transition-[translate] duration-200 group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        }
        products={products}
      />
    </section>
  );
}

const steps = [
  { title: "Бараагаа сонгох", text: "Ангиллаар шүүж, хэмжээгээ сонгоод сагсандаа нэмнэ." },
  { title: "Захиалга өгөх", text: "Бүртгэлээрээ нэвтэрч, хаягаа бичээд QPay-ээр эсвэл бэлнээр төлнө." },
  // TODO(owner): delivery times and area are unknown; do not promise them here.
  { title: "Хүргүүлж авах", text: "Бараагаа хаягаараа хүлээн авна. Хүргэлтийн цагийг ажилтан тантай тохирно." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="border-y border-line bg-surface/50">
      <div className={`${sectionWrap} grid gap-12 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
        <div>
          <h2 id="how-heading" className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
            Захиалга <span className="text-primary-text">гурван алхам</span>
          </h2>
          <p className="mt-5 max-w-sm text-muted">Хүссэн газраасаа, хүссэн бараагаа захиалаад аваарай</p>
        </div>
        <Reveal as="ol" className="grid gap-4">
          {steps.map((s, i) => (
            // Each step lights 500ms after the last; the line below draws in between.
            <li
              key={s.title}
              className="step relative flex gap-5 rounded-[24px] border border-primary/60 bg-primary/[0.07] p-5 sm:p-6"
              style={{ ["--d" as string]: `${i * 500}ms` }}
            >
              {i < steps.length - 1 ? (
                <span
                  className="m-draw-down absolute -bottom-10 left-[2.3rem] top-14 z-[5] w-px origin-top bg-accent sm:left-[2.55rem] sm:top-[3.75rem] sm:-bottom-11"
                  style={{ ["--d" as string]: `${i * 500 + 250}ms` }}
                  aria-hidden
                />
              ) : null}
              <span
                className="step-badge tnum relative z-10 grid size-9 shrink-0 place-items-center rounded-full border border-primary bg-primary font-display text-sm font-semibold text-on-primary"
                style={{ ["--d" as string]: `${i * 500}ms` }}
              >
                {i + 1}
              </span>
              <span>
                <span className="block font-display text-lg font-medium">{s.title}</span>
                <span className="mt-1.5 block text-muted">{s.text}</span>
              </span>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function AppSection() {
  return (
    <section id="app" aria-labelledby="app-heading" className={`${sectionWrap} py-16 sm:py-24`}>
      <div data-contrast="brand" className="relative overflow-hidden rounded-[32px] bg-brand-deep text-on-brand">
        <div className="pointer-events-none absolute -bottom-40 -right-32 size-96 rounded-full bg-accent-on-brand" aria-hidden />
        <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-12 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h2 id="app-heading" className="font-display text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-[2.75rem]">
              Цахим дэвтэр <span className="text-primary-on-brand">апп</span>
            </h2>
            <p className="mt-4 text-xl text-on-brand-soft">{site.tagline}</p>
            <p className="mt-4 max-w-xl text-on-brand-muted">
              Цахим дэвтэр нь бараа борлуулалтын бизнес эрхлэгчдэд зориулсан өдөр тутмын борлуулалтын бүртгэл, орлого зарлага, хүргэлтийн бүртгэл, өглөг авлагын хяналт, өдөр тутмын хаалт зэрэг санхүүгийн бүхий л үйл ажиллагааг нэг дор багтаасан гар утасны апп юм.
            </p>
            <Reveal as="ul" className="mt-7 flex flex-wrap gap-2 [--stagger:30ms]" aria-label="Апп-ын боломжууд">
              {site.appFeatures.map((f, i) => (
                <li key={f} style={{ ["--i" as string]: i }} className="m-pop rounded-full border border-on-brand/20 bg-device/15 px-3.5 py-1.5 text-[0.9375rem] text-on-brand">
                  {f}
                </li>
              ))}
            </Reveal>
            <StoreLinks className="mt-9 [&_p]:text-on-brand-muted" />
          </div>
          <AppPhone />
        </div>
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "Захиалгаа хэрхэн өгөх вэ?",
    a: `Бараагаа сагсандаа нэмээд «Захиалах» товчийг дарна.`,
  },
  {
    q: "Хэмжээгээ хэрхэн сонгох вэ?",
    // TODO(owner): add a size chart (cm) per category when it is ready.
    a: `Бүтээгдэхүүн бүрийн хуудсанд байгаа хэмжээнүүдээс сонгоно. Эргэлзвэл тухайн дэлгүүрийн дугаараас зөвлөгөө аваарай.`,
  },
  {
    q: "Төлбөрөө хэрхэн төлөх вэ?",
    a: "QPay-ээр банкны аппаа ашиглан QR уншуулж төлнө. Мөн дансаар шилжүүлэх, бараагаа хүлээн авахдаа бэлнээр төлөх боломжтой.",
  },
  {
    // TODO(owner): delivery fee, area and time are not decided. Replace with the real policy.
    q: "Хүргэлт хэдэн хоногт, ямар үнээр хийгдэх вэ?",
    a: "Хүргэлтийн хугацаа, төлбөрийг захиалга баталгаажуулах үед дэлгүүрийн ажилтан танд мэдэгдэнэ.",
  },
  {
    // TODO(owner): return policy is not decided. Replace with the real policy.
    q: "Барааг буцааж, солиулж болох уу?",
    a: `Тухайн дэлгүүрийн холбоо барих бүртгэлээр холбогдож лавлана.`,
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-heading" className={`${sectionWrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
      <div>
        <h2 id="faq-heading" className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          Түгээмэл <span className="text-primary-text">асуулт</span>
        </h2>
        <p className="mt-5 max-w-sm text-muted">
          Хариулт олдсонгүй юу?{" "}
          <Link href="/contact" className="link">
            Бидэнтэй холбогдоорой
          </Link>
          .
        </p>
      </div>
      <Reveal className="[--stagger:60ms]">
        <span className="m-draw block h-px origin-left bg-line" aria-hidden />
        {faqs.map((f, i) => (
          <div key={f.q} style={{ ["--i" as string]: i + 1 }}>
            <details className="faq group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown size={22} className="shrink-0 text-muted transition-transform duration-[var(--dur-base)] group-open:rotate-180" aria-hidden />
              </summary>
              <p className="max-w-[60ch] pb-6 text-muted">{f.a}</p>
            </details>
            <span className="m-draw block h-px origin-left bg-line" aria-hidden />
          </div>
        ))}
      </Reveal>
    </section>
  );
}
