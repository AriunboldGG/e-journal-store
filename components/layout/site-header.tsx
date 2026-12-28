import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { CartButton } from "@/components/cart/cart-button";
import { AccountSlot, MobileAccountLinks, SignInLink } from "./account-slot";
import { HeaderSearch } from "./header-search";
import { HeaderContrast } from "./header-contrast";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LocalHeaderAccount, LocalMobileAccount } from "@/components/auth/local-auth";
import Link from "next/link";
import { Menu } from "lucide-react";
import { mainNav } from "@/lib/site";

function StaticNav() {
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="inline-flex min-h-11 items-center rounded-full px-3.5 text-[0.9375rem] font-medium text-muted xl:px-4">
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MenuButtonPlaceholder() {
  return (
    <span className="icon-btn lg:hidden" aria-hidden>
      <Menu size={24} />
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="fixed inset-x-3 top-3 z-40 sm:inset-x-5 sm:top-4">
      <HeaderContrast />
      <div className="site-pill mx-auto flex h-16 max-w-[1200px] items-center gap-2 rounded-full border border-line bg-surface/85 pl-5 pr-2 shadow-[0_12px_40px_-16px_var(--shadow)] backdrop-blur-[14px]">
        <Wordmark />
        <nav aria-label="Үндсэн" className="mx-auto hidden lg:block">
          <Suspense fallback={<StaticNav />}>
            <NavLinks />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Suspense fallback={null}>
            <HeaderSearch className="mr-1 hidden w-44 xl:block" />
          </Suspense>
          <ThemeToggle className="hidden lg:inline-flex" />
          <CartButton />
          {/* Supabase accounts when configured; otherwise the browser-only demo accounts. */}
          <div className="hidden lg:block">
            {isSupabaseConfigured ? (
              <Suspense fallback={<SignInLink />}>
                <AccountSlot />
              </Suspense>
            ) : (
              <LocalHeaderAccount />
            )}
          </div>
          <Suspense fallback={<MenuButtonPlaceholder />}>
          <MobileMenu
            account={
              isSupabaseConfigured ? (
                <Suspense fallback={<div className="h-12 rounded-full bg-surface-2" />}>
                  <MobileAccountLinks />
                </Suspense>
              ) : (
                <LocalMobileAccount />
              )
            }
          />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
