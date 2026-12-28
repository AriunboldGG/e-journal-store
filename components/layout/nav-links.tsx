"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/lib/site";
import { cx } from "@/lib/format";

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  // A single product lives at /product/<id> but belongs to the /products section.
  const path = pathname.replace(/^\/product\//, "/products/");
  return path === href || path.startsWith(`${href}/`);
}

export function NavLinks({ pathname: fixed }: { pathname?: string } = {}) {
  const live = usePathname();
  const pathname = fixed ?? live;
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "inline-flex min-h-11 items-center rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors xl:px-4",
                active ? "bg-surface-2 text-text" : "text-muted hover:text-text",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
