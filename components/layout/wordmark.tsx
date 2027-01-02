"use client";

import Link from "next/link";
import { useStoreTheme } from "@/lib/store-theme/client";
import { StoreBrand } from "./store-brand";

export function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  const { theme } = useStoreTheme();
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="inline-flex min-h-11 min-w-0 max-w-[15rem] items-center gap-2 whitespace-nowrap rounded-full font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-text"
      aria-label={`${theme.storeName}, нүүр хуудас`}
    >
      <StoreBrand logoClassName="h-8 max-w-24" />
    </Link>
  );
}
