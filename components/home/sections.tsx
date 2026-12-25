import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { StoreLinks } from "@/components/layout/store-links";
import type { Category, Product } from "@/lib/data/types";
import { site } from "@/lib/site";

const sectionWrap = "mx-auto max-w-[1200px] px-5 sm:px-8";

export function Categories({ categories, cover }: { categories: Category[]; cover: Record<string, { image: string; count: number }> }) {
  return (
    <section aria-labelledby="cat-heading" className={`${sectionWrap} py-16 sm:py-24`}>
      <h2 id="cat-heading" className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
        Ангиллаар <span className="text-accent">хайх</span>
      </h2>
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {categories.map((c, i) => (
          <li key={c.id} className={i === 0 ? "col-span-2 sm:col-span-1" : undefined}>
            <Link
              href={`/products?category=${c.slug}`}
              className="panel group flex h-full flex-col p-3 transition-colors hover:border-line-strong sm:p-4"
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-[12px] bg-paper-2">
                {cover[c.slug] ? (
                  <Image
                    src={cover[c.slug].image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
                    className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.05]"
                  />
                ) : null}
              </span>
              <span className="mt-4 flex items-end justify-between gap-2 px-1">
                <span>
                  <span className="block font-medium leading-snug sm:text-lg">{c.name}</span>
                  <span className="tnum text-sm text-muted">{cover[c.slug]?.count ?? 0} бүтээгдэхүүн</span>
                </span>
                <ArrowRight
                  size={20}
                  className="mb-1 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-accent"
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Featured({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="featured-heading" className={`${sectionWrap} py-16 sm:py-24`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="featured-heading" className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          Онцлох <span className="text-accent">бүтээгдэхүүн</span>
        </h2>
        <Link href="/products" className="link inline-flex min-h-11 items-center gap-1">
          Бүгдийг үзэх
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const steps = [
  { title: "Бараагаа сонгох", text: "Ангилал, улирлаар шүүж, хэмжээгээ сонгоод сагсандаа нэмнэ." },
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
            Захиалга <span className="text-accent">гурван алхам</span>
          </h2>
          <p className="mt-5 max-w-sm text-muted">Хэнд ч залгах шаардлагагүй. Утаснаасаа хэдхэн минутад захиална.</p>
        </div>
        <ol className="relative grid gap-4">
          {/* The thin line joining the steps. */}
          <span className="absolute bottom-10 left-[2.15rem] top-10 w-px bg-line-strong" aria-hidden />
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`relative flex gap-5 rounded-[20px] border p-5 sm:p-6 ${
                i === 0 ? "border-accent/60 bg-accent/[0.07]" : "border-line bg-bg"
              }`}
            >
              <span
                className={`tnum relative z-10 grid size-9 shrink-0 place-items-center rounded-full border font-display text-sm font-semibold ${
                  i === 0 ? "border-accent bg-accent text-accent-ink" : "border-line-strong bg-surface text-text"
                }`}
              >
                {i + 1}
              </span>
              <span>
                <span className="block font-display text-lg font-medium">{s.title}</span>
                <span className="mt-1.5 block text-muted">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function AppPreview() {
  // Illustrative interface. Figures are labelled as an example, not real data.
  const rows = [
    { label: "Борлуулалт", value: "₮1,284,000" },
    { label: "Бэлнээр", value: "₮412,000" },
    { label: "Шилжүүлгээр", value: "₮872,000" },
    { label: "Авлага", value: "₮96,500" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-[320px]">
      <div className="rounded-[40px] border border-on-brand/15 bg-device p-2.5 shadow-[0_40px_80px_-30px_var(--shadow)]">
        <div className="overflow-hidden rounded-[32px] bg-paper text-paper-ink">
          <div className="flex items-center justify-between bg-brand-deep px-5 pb-5 pt-6 text-on-brand">
            <div>
              <p className="text-xs text-paper/75">Өдрийн хаалт</p>
              <p className="font-display text-lg font-medium">Өнөөдөр</p>
            </div>
            <span className="rounded-full bg-paper/15 px-2.5 py-1 text-xs">Жишээ</span>
          </div>
          <ul className="ruled px-5">
            {rows.map((r) => (
              <li key={r.label} className="flex items-center justify-between py-3.5 text-[0.9375rem]">
                <span className="text-paper-muted">{r.label}</span>
                <span className="tnum font-semibold">{r.value}</span>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 px-5 pb-6 pt-3">
            <span className="rounded-full bg-paper-ink py-2.5 text-center text-sm font-medium text-paper">Борлуулалт</span>
            <span className="rounded-full border border-paper-line py-2.5 text-center text-sm font-medium">Тайлан</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppSection() {
  return (
    <section aria-labelledby="app-heading" className={`${sectionWrap} py-16 sm:py-24`}>
      <div className="relative overflow-hidden rounded-[28px] border border-on-brand/10 bg-brand-deep text-on-brand">
        <div
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,color-mix(in_srgb,var(--on-brand)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--on-brand)_6%,transparent)_1px,transparent_1px)] [background-size:32px_32px]"
          aria-hidden
        />
        <div className="relative grid items-center gap-12 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h2 id="app-heading" className="font-display text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-[2.75rem]">
              Цахим дэвтэр <span className="text-accent-on-brand">апп</span>
            </h2>
            <p className="mt-4 text-xl text-on-brand-soft">{site.tagline}</p>
            <p className="mt-4 max-w-xl text-on-brand-muted">
              Өдөр тутмын худалдаагаа утаснаасаа хөтөлнө. Цаасан дэвтрийн оронд бүх тооцоо нэг дор, ил тод.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2" aria-label="Апп-ын боломжууд">
              {site.appFeatures.map((f) => (
                <li key={f} className="rounded-full border border-on-brand/20 bg-device/15 px-3.5 py-1.5 text-[0.9375rem] text-on-brand">
                  {f}
                </li>
              ))}
            </ul>
            <StoreLinks className="mt-9 [&_p]:text-on-brand-muted" />
          </div>
          <AppPreview />
        </div>
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "Захиалгаа хэрхэн өгөх вэ?",
    a: `Бараагаа сагсандаа нэмээд «Захиалах» товчийг дарна. Утсаар ч захиалж болно: ${site.phoneDisplay}.`,
  },
  {
    q: "Хэмжээгээ хэрхэн сонгох вэ?",
    // TODO(owner): add a size chart (cm) per category when it is ready.
    a: `Бүтээгдэхүүн бүрийн хуудсанд байгаа хэмжээнүүдээс сонгоно. Эргэлзвэл ${site.phoneDisplay} дугаараас зөвлөгөө аваарай.`,
  },
  {
    q: "Төлбөрөө хэрхэн төлөх вэ?",
    a: "QPay-ээр банкны аппаа ашиглан QR уншуулж төлнө. Мөн дансаар шилжүүлэх, бараагаа хүлээн авахдаа бэлнээр төлөх боломжтой.",
  },
  {
    // TODO(owner): delivery fee, area and time are not decided. Replace with the real policy.
    q: "Хүргэлт хэдэн хоногт, ямар үнээр хийгдэх вэ?",
    a: "Хүргэлтийн хугацаа, төлбөрийг захиалга баталгаажуулах үед манай ажилтан танд мэдэгдэнэ.",
  },
  {
    // TODO(owner): return policy is not decided. Replace with the real policy.
    q: "Барааг буцааж, солиулж болох уу?",
    a: `Буцаалт, солилтын нөхцөлийг ${site.phoneDisplay} дугаараас эсвэл ${site.email} хаягаар лавлана уу.`,
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-heading" className={`${sectionWrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
      <div>
        <h2 id="faq-heading" className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          Түгээмэл <span className="text-accent">асуулт</span>
        </h2>
        <p className="mt-5 max-w-sm text-muted">
          Хариулт олдсонгүй юу?{" "}
          <Link href="/contact" className="link">
            Бидэнтэй холбогдоорой
          </Link>
          .
        </p>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown size={22} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden />
            </summary>
            <p className="max-w-[60ch] pb-6 text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-heading" className={`${sectionWrap} pb-8 pt-16 sm:pt-24`}>
      <div className="panel relative overflow-hidden px-6 py-14 text-center sm:px-12 sm:py-20">
        <div className="paper-grid !h-full" aria-hidden />
        <h2 id="cta-heading" className="relative mx-auto max-w-3xl font-display text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-5xl">
          Улирлын хувцсаа <span className="text-accent">өнөөдөр захиалаарай</span>
        </h2>
        <p className="relative mx-auto mt-5 max-w-lg text-muted">Хэмжээ, үлдэгдэл бүр дээр харагдана. Асуух зүйл байвал утсаар холбогдоорой.</p>
        <div className="relative mt-9 flex flex-wrap justify-center gap-4">
          <Link href="/products" className="btn btn-primary">
            Бүтээгдэхүүн үзэх
            <ArrowRight size={18} aria-hidden />
          </Link>
          <Link href="/contact" className="btn btn-secondary">
            Холбоо барих
          </Link>
        </div>
      </div>
    </section>
  );
}
