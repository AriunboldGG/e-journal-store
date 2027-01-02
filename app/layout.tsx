import { themeScript } from "@/lib/theme";
import type { Metadata, Viewport } from "next";
import { Geologica, Onest } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-provider";
import { CartSheet } from "@/components/cart/cart-sheet";
import { CartToast } from "@/components/cart/cart-toast";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { site } from "@/lib/site";
import "./globals.css";

// Onest is the text face. It has Ө and Ү but no ₮, so Geologica sits behind it in the
// font stack and supplies that sign. No adjusted fallback: a system face would claim ₮ first.
const onest = Onest({
  variable: "--font-onest",
  subsets: ["cyrillic", "cyrillic-ext", "latin", "latin-ext"],
  display: "swap",
  adjustFontFallback: false,
});

const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["cyrillic", "cyrillic-ext", "latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — онлайн дэлгүүр`,
    template: `%s | ${site.name}`,
  },
  description: `${site.name} дэлгүүрийн бараа. Онлайнаар захиалаарай.`,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "mn_MN",
    siteName: site.name,
    title: `${site.name} — онлайн дэлгүүр`,
    description: `${site.name} дэлгүүрийн бараа. Онлайнаар захиалаарай.`,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // Browser chrome colour follows the system setting; the page itself follows the td-theme cookie.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111214" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" data-theme="dark" className={`${onest.variable} ${geologica.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[60] -translate-y-[calc(100%+2rem)] rounded-full bg-primary px-5 py-3 font-semibold text-on-primary transition-transform focus:translate-y-0"
        >
          Үндсэн агуулга руу шилжих
        </a>
        <CartProvider>
          <SiteHeader />
          <main id="main" className="relative z-10 flex-1 overflow-x-clip pt-24 sm:pt-28">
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
