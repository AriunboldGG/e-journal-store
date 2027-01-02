import Link from "next/link";
import { ArrowRight, QrCode, Smartphone, Truck } from "lucide-react";
import { HeroShowcase } from "./hero-showcase";
import type { Product } from "@/lib/data/types";

// Only what the site already says elsewhere; no delivery times or numbers.
const facts = [
  { icon: Smartphone, title: "Апп-аас дэлгүүрээ удирдана", text: "Бараа, борлуулалт нэг дор" },
  { icon: QrCode, title: "QPay эсвэл бэлнээр", text: "Төлбөрөө сонгож төлнө" },
  { icon: Truck, title: "Хаягаар хүргэнэ", text: "Захиалгаа хүлээн авна" },
];

/** Headline, one sentence and one action; real products on show beside them. */
export function Hero({ products }: { products: Product[] }) {
  const items = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    price: p.price,
    image: p.images[0]?.url ?? "",
    alt: p.images[0]?.alt ?? p.name,
  }));

  return (
    <section className="hero-backdrop">
      <div className="mx-auto grid max-w-[1200px] gap-x-12 gap-y-10 px-5 pb-16 pt-8 sm:px-8 sm:pt-12 lg:min-h-[min(46rem,calc(100svh-var(--header-h)))] lg:grid-cols-[1.1fr_1fr] lg:content-center lg:pb-20 lg:pt-10">
      <div className="lg:self-end">
        {/* Lead-in small and light, the promise large: two sizes from one heading. */}
        <h1 className="hero-in font-display text-[1.75rem] font-medium leading-[1.2] tracking-[-0.035em] sm:text-[2.5rem] lg:text-[2.25rem] xl:text-[2.75rem]">
          Аппликейшнээс эрхээ идэвхжүүлээд{" "}
          <span className="mt-3 block text-balance text-[1.43em] leading-[1.04] text-primary-text">онлайн шоптой болоорой</span>
        </h1>
        <p
          className="hero-in mt-6 max-w-[30rem] text-balance text-lg leading-relaxed text-muted"
          style={{ ["--i" as string]: 1 }}
        >
          Аппликейшнээсээ бараагаа удирдаад, онлайн борлуулалтаа вебсайтдаа даатгаарай
        </p>
        <div className="hero-in mt-9 flex flex-wrap gap-4" style={{ ["--i" as string]: 2 }}>
          <Link href="/products" className="btn btn-primary btn-cta">
            Бүтээгдэхүүн үзэх
            <span className="cta-dot" aria-hidden>
              <ArrowRight size={18} />
            </span>
          </Link>
          {/* Goes to the app section, which has both store links. */}
          <a href="#app" className="btn btn-secondary min-h-[52px] px-6">
            <Smartphone size={18} aria-hidden />
            Апп татах
          </a>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <HeroShowcase items={items} />
        </div>
      ) : null}

      {/* After the photo on phones, under the buttons on wide screens. */}
      <ul className="hero-in grid gap-4 border-t border-line-strong pt-6 sm:grid-cols-3 lg:col-start-1 lg:self-start" style={{ ["--i" as string]: 3 }}>
        {facts.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3 sm:flex-col">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-text">
              <Icon size={20} aria-hidden />
            </span>
            <span>
              <span className="block font-medium leading-snug">{title}</span>
              <span className="mt-1 block text-sm text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
