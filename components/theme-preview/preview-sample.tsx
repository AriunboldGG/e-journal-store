import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { Price } from "@/components/product/price";
import { StockBadge } from "@/components/product/stock-badge";
import { buildTokens } from "@/lib/store-theme/palette";
import { tokenStyle } from "@/lib/store-theme/paint";
import { hasDefaultColors, type StoreTheme } from "@/lib/store-theme/theme";

/**
 * A small shop in the chosen colours. Its own data-theme gives it the neutrals
 * and default brand tokens of that mode; chosen colours go on top.
 */
export function PreviewSample({ theme }: { theme: StoreTheme }) {
  const name = theme.storeName.trim() || "Дэлгүүрийн нэр";
  const style = hasDefaultColors(theme) ? undefined : tokenStyle(buildTokens(theme.primary, theme.accent, theme.defaultMode));
  return (
    <div data-theme={theme.defaultMode} style={style} className="overflow-hidden rounded-[24px] border border-line-strong bg-bg text-text">
      <div className="flex h-16 items-center gap-2 border-b border-line bg-surface px-4">
        {theme.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- a data URL or any host
          <img src={theme.logoUrl} alt={name} className="h-8 w-auto max-w-24 shrink-0 object-contain" />
        ) : null}
        <span className="truncate font-display font-semibold">{name}</span>
        <span className="relative ml-auto grid size-10 shrink-0 place-items-center" aria-hidden>
          <ShoppingBag size={22} />
          <span className="absolute right-0 top-0 grid size-5 place-items-center rounded-full bg-accent text-xs font-bold text-on-accent">2</span>
        </span>
      </div>

      <div className="space-y-5 p-4">
        <p className="font-display text-2xl font-medium leading-tight">
          Шинэ <span className="text-primary-text">цуглуулга</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <span className="btn btn-primary btn-sm">Бүтээгдэхүүн үзэх</span>
          <span className="btn btn-secondary btn-sm">Дэлгэрэнгүй</span>
        </div>
        <span className="block h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <span className="block h-full w-2/5 rounded-full bg-accent" />
        </span>

        <div className="paper-card mx-auto max-w-64 overflow-hidden">
          <div className="relative aspect-[4/3] bg-paper-2">
            <Image src="/products/w-tee-cream.jpg" alt="Жишээ барааны зураг" fill sizes="260px" className="object-cover" />
          </div>
          <div className="space-y-2 p-3">
            <p className="font-medium leading-snug">Жишээ бараа</p>
            <Price price={45000} />
            <StockBadge stock={12} />
            <span className="btn btn-primary btn-sm w-full">Сагсанд нэмэх</span>
          </div>
        </div>

        <div className="rounded-[20px] bg-brand-deep p-4 text-on-brand">
          <p className="font-display text-lg font-medium">
            Цахим <span className="text-primary-on-brand">дэлгүүр</span>
          </p>
          <p className="mt-1 text-sm text-on-brand-muted">
            Онцлох хэсэг иймэрхүү харагдана.
          </p>
          <span className="mt-3 block h-1.5 w-12 rounded-full bg-accent-on-brand" aria-hidden />
        </div>
      </div>
    </div>
  );
}
