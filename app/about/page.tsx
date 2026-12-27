import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StoreLinks } from "@/components/layout/store-links";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Бидний тухай",
  description: `${site.name}: ${site.tagline}. Монголын жижиг, дунд бизнес эрхлэгчдэд зориулсан апп ба дэлгүүр.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <section className="grid gap-10 pb-16 pt-6 sm:pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:pb-24">
        <div>
          <h1 className="font-display text-[2.5rem] font-medium leading-[1.05] tracking-[-0.035em] sm:text-6xl">
            Таны бизнесийн <span className="text-accent">хувийн санхүүч</span>
          </h1>
          <span className="double-rule mt-7" aria-hidden />
        </div>
        <p className="max-w-xl text-lg text-muted">{site.origin}</p>
      </section>

      <section aria-label="Эрхэм зорилго ба алсын хараа" className="grid gap-4 md:grid-cols-2">
        <div className="panel p-6 sm:p-8">
          <h2 className="text-sm font-semibold text-muted">Эрхэм зорилго</h2>
          <p className="mt-4 font-display text-xl font-medium leading-snug tracking-[-0.01em] sm:text-2xl">{site.mission}</p>
        </div>
        <div className="panel border-accent/50 bg-accent/[0.06] p-6 sm:p-8">
          <h2 className="text-sm font-semibold text-muted">Алсын хараа</h2>
          <p className="mt-4 font-display text-xl font-medium leading-snug tracking-[-0.01em] sm:text-2xl">{site.vision}</p>
        </div>
      </section>

      <section aria-labelledby="app-does" className="grid gap-10 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 id="app-does" className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
            Апп юу <span className="text-accent">хийдэг вэ</span>
          </h2>
          <p className="mt-5 max-w-sm text-muted">
            Цахим дэвтэр нь дэлгүүрийн өдөр тутмын тооцоог хялбараар бүртгэж, хийж таны санхүүгийн бүх тооцооллыг хийдэг.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {site.appFeatures.map((f) => (
            <li key={f} className="flex min-h-16 items-center gap-3 rounded-[16px] border border-line bg-surface px-5">
              <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden />
              <span className="text-lg">{f}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="get" className="grid gap-4 md:grid-cols-2">
        <div className="paper-card flex flex-col p-6 sm:p-8">
          <h2 id="get" className="font-display text-2xl font-medium tracking-[-0.02em]">
            Апп татах
          </h2>
          <p className="mt-3 text-paper-muted">Утсандаа суулгаад бараа, борлуулалт, авлага, өглөг, зарлага, хүргэлт, санхүү, өдөр тутмын хаалтаа өнөөдрөөс хөтөлж эхлээрэй.</p>
          <StoreLinks tone="paper" className="mt-6" />
        </div>
        <div className="panel flex flex-col p-6 sm:p-8">
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em]">Дэлгүүр</h2>
          <p className="mt-3 text-muted">Таны бараа таны вебсайтад л харагдана</p>
          <Link href="/products" className="btn btn-primary mt-6 w-fit">
            Бүтээгдэхүүн үзэх
            <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
