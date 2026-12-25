import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { isSupabaseConfigured } from "@/lib/env";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Холбоо барих",
  description: `Утас ${site.phoneDisplay}, и-мэйл ${site.email}. ${site.address}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const items = [
    { icon: Phone, label: "Утас", value: site.phoneDisplay, href: `tel:${site.phone}` },
    { icon: Mail, label: "И-мэйл", value: site.email, href: `mailto:${site.email}` },
    { icon: MapPin, label: "Хаяг", value: site.address },
    { icon: Clock, label: "Ажлын цаг", value: site.hours },
  ];
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <div className="pb-10 pt-6 sm:pt-12">
        <h1 className="font-display text-[2.5rem] font-medium leading-[1.05] tracking-[-0.035em] sm:text-6xl">
          Холбоо <span className="text-accent">барих</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted">Асуулт, захиалга, санал хүсэлтээ бидэнд илгээгээрэй.</p>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <ul className="grid gap-3">
          {items.map(({ icon: Icon, label, value, href }) => (
            <li key={label} className="panel flex items-start gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface-2">
                <Icon size={20} className="text-accent" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-muted">{label}</span>
                {href ? (
                  <a href={href} className="link tnum inline-flex min-h-10 items-center break-words text-lg">
                    {value}
                  </a>
                ) : (
                  <span className="block text-lg">{value}</span>
                )}
              </span>
            </li>
          ))}
          <li className="panel p-5">
            <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-10 items-center text-lg">
              Facebook хуудас
            </a>
          </li>
        </ul>
        <section aria-labelledby="form-heading" className="panel p-5 sm:p-8">
          <h2 id="form-heading" className="font-display text-xl font-medium">
            Зурвас илгээх
          </h2>
          <div className="mt-6">
            <ContactForm online={isSupabaseConfigured} />
          </div>
        </section>
      </div>
    </div>
  );
}
