import Link from "next/link";
import { site } from "@/lib/site";

// TODO(owner): replace with public/logo.svg once the logo is supplied. Do not draw one.
export function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-text"
      aria-label={`${site.name}, нүүр хуудас`}
    >
      Цахим&nbsp;<span className="text-accent">дэвтэр</span>
    </Link>
  );
}
