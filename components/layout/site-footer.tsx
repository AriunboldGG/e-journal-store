import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { mainNav, site } from "@/lib/site";
import { StoreLinks } from "./store-links";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-line bg-surface/40">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.2fr_1.1fr]">
        <div>
          <p className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-[-0.02em]">
            <Image src="/logo/logo-mark.svg" alt="" width={40} height={40} className="size-10 shrink-0" />
            <span>
              Цахим <span className="text-accent">дэвтэр</span>
            </span>
          </p>
          <p className="mt-3 max-w-xs text-muted">{site.tagline}</p>
          <a
            href={site.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="link mt-5 inline-flex min-h-10 items-center"
          >
            Facebook хуудас
          </a>
        </div>

        <nav aria-label="Хөл хэсгийн цэс">
          <h2 className="text-sm font-semibold text-muted">Цэс</h2>
          <ul className="mt-3 space-y-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-10 items-center hover:text-accent-strong">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cart" className="inline-flex min-h-10 items-center hover:text-accent-strong">
                Сагс
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-muted">Холбоо барих</h2>
          <ul className="mt-3 space-y-1">
            <li className="flex min-h-10 items-start gap-3 py-1.5">
              <Phone size={18} className="mt-1 shrink-0 text-muted" aria-hidden />
              <a href={`tel:${site.phone}`} className="tnum -my-2 inline-flex min-h-10 items-center hover:text-accent-strong">
                {site.phoneDisplay}
              </a>
            </li>
            <li className="flex min-h-10 items-start gap-3 py-1.5">
              <Mail size={18} className="mt-1 shrink-0 text-muted" aria-hidden />
              <a href={`mailto:${site.email}`} className="-my-2 inline-flex min-h-10 items-center break-all hover:text-accent-strong">
                {site.email}
              </a>
            </li>
            <li className="flex min-h-10 items-start gap-3 py-1.5">
              <MapPin size={18} className="mt-1 shrink-0 text-muted" aria-hidden />
              <span>{site.address}</span>
            </li>
            <li className="flex min-h-10 items-start gap-3 py-1.5">
              <Clock size={18} className="mt-1 shrink-0 text-muted" aria-hidden />
              <span>{site.hours}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-muted">Цахим дэвтэр апп татах</h2>
          <StoreLinks className="mt-3" />
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            © <CurrentYear /> {site.company}
          </p>
          <a href={site.privacy} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-10 w-fit items-center text-muted">
            Нууцлалын бодлого
          </a>
        </div>
      </div>
    </footer>
  );
}
