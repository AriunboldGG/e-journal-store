import type { Metadata, Viewport } from "next";
import { Geologica } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-provider";
import { CartSheet } from "@/components/cart/cart-sheet";
import { CartToast } from "@/components/cart/cart-toast";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { site } from "@/lib/site";
import "./globals.css";

// Geologica covers Mongolian Cyrillic (Ө ө Ү ү, in cyrillic-ext) and the ₮ sign (latin-ext)
// in every weight. Unbounded and Onest were tested and dropped: Unbounded lacks Ө Ү ₮,
// Onest lacks ₮. The SHRP axis gives display text its sharper cut.
const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["cyrillic", "cyrillic-ext", "latin", "latin-ext"],
  axes: ["SHRP"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — дэлгүүрийн тоног төхөөрөмж`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "mn_MN",
    siteName: site.name,
    title: `${site.name} — дэлгүүрийн тоног төхөөрөмж`,
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#050807",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${geologica.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Үндсэн агуулга руу шилжих
        </a>
        <CartProvider>
          <div className="paper-grid" aria-hidden />
          <SiteHeader />
          <main id="main" className="relative z-10 flex-1 pt-24 sm:pt-28">
            {children}
          </main>
          <SiteFooter />
          <CartSheet />
          <CartToast />
        </CartProvider>
      </body>
    </html>
  );
}
