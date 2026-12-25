import { Suspense } from "react";
import { CartButton } from "@/components/cart/cart-button";
import { AccountSlot, MobileAccountLinks, SignInLink } from "./account-slot";
import { HeaderSearch } from "./header-search";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <header className="fixed inset-x-3 top-3 z-40 sm:inset-x-5 sm:top-4">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-2 rounded-full border border-line bg-surface/85 pl-5 pr-2 shadow-[0_12px_40px_-16px_rgb(0_0_0/0.9)] backdrop-blur-md">
        <Wordmark />
        <nav aria-label="Үндсэн" className="mx-auto hidden lg:block">
          <NavLinks />
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Suspense fallback={null}>
            <HeaderSearch className="mr-1 hidden w-40 lg:block xl:w-56" />
          </Suspense>
          <CartButton />
          <div className="hidden lg:block">
            <Suspense fallback={<SignInLink />}>
              <AccountSlot />
            </Suspense>
          </div>
          <MobileMenu
            account={
              <Suspense fallback={<div className="h-12 rounded-full bg-surface-2" />}>
                <MobileAccountLinks />
              </Suspense>
            }
          />
        </div>
      </div>
    </header>
  );
}
