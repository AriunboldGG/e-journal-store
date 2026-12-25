import { formatPrice } from "@/lib/format";
import { cx } from "@/lib/format";

type Props = {
  price: number;
  compareAt?: number | null;
  size?: "md" | "lg";
  tone?: "paper" | "dark";
};

export function Price({ price, compareAt, size = "md", tone = "paper" }: Props) {
  const discounted = compareAt !== null && compareAt !== undefined && compareAt > price;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span
        className={cx(
          "tnum font-semibold tracking-[-0.01em]",
          size === "lg" ? "font-display text-3xl sm:text-4xl" : "text-lg",
        )}
      >
        {discounted ? <span className="sr-only">Хямдарсан үнэ </span> : null}
        {formatPrice(price)}
      </span>
      {discounted ? (
        <span
          className={cx(
            "tnum line-through decoration-1",
            size === "lg" ? "text-lg" : "text-sm",
            tone === "paper" ? "text-paper-muted" : "text-muted",
          )}
        >
          <span className="sr-only">Хуучин үнэ </span>
          {formatPrice(compareAt)}
        </span>
      ) : null}
    </p>
  );
}

export function discountPercent(price: number, compareAt: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
