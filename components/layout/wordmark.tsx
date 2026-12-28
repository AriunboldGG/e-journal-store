import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

export function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-text"
      aria-label={`${site.name}, нүүр хуудас`}
    >
      <Image src="/logo/logo-mark.svg" alt="" width={32} height={32} className="size-8 shrink-0" />
      <span>
        Цахим&nbsp;<span className="text-accent">дэвтэр</span>
      </span>
    </Link>
  );
}
