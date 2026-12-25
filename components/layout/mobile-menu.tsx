"use client";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Suspense, useState, type ReactNode } from "react";
import { mainNav, site } from "@/lib/site";
import { cx } from "@/lib/format";
import { isActive } from "./nav-links";
import { HeaderSearch } from "./header-search";
import { Wordmark } from "./wordmark";

export function MobileMenu({ account }: { account: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="icon-btn lg:hidden" aria-label="Цэс нээх">
        <Menu size={24} aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          className="menu-panel fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg focus:outline-none"
          aria-describedby={undefined}
        >
          <div className="paper-grid" aria-hidden />
          <div className="relative z-10 mx-3 mt-3 flex h-16 items-center justify-between rounded-full border border-line bg-surface pl-5 pr-2">
            <Wordmark onNavigate={close} />
            <Dialog.Close className="icon-btn" aria-label="Цэс хаах">
              <X size={24} aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Title className="sr-only">Үндсэн цэс</Dialog.Title>
          <div className="relative z-10 flex flex-1 flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
            <div onSubmit={close}>
              <Suspense fallback={<div className="h-11 rounded-full bg-surface-2" />}>
                <HeaderSearch id="mobile-search" />
              </Suspense>
            </div>
            <nav aria-label="Үндсэн" className="mt-6">
              <ul className="divide-y divide-line border-y border-line">
                {mainNav.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className={cx(
                          "flex min-h-16 items-center justify-between font-display text-2xl font-medium tracking-[-0.02em]",
                          active ? "text-accent" : "text-text",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="mt-6" onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) close();
            }}>
              {account}
            </div>
            <ThemeToggle withLabel className="mt-6" />
            <div className="mt-auto pt-10 text-muted">
              <a href={`tel:${site.phone}`} className="link block w-fit py-2">
                {site.phoneDisplay}
              </a>
              <a href={`mailto:${site.email}`} className="link block w-fit py-2">
                {site.email}
              </a>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
