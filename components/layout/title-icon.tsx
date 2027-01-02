import type { LucideIcon } from "lucide-react";

/** The round badge that sits before a page headline. */
export function TitleIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-text sm:size-14">
      <Icon className="size-6 sm:size-7" aria-hidden />
    </span>
  );
}
