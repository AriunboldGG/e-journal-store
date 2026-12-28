import { cx, formatPrice } from "@/lib/format";

export function Price({ price, size = "md" }: { price: number; size?: "md" | "lg" }) {
  return (
    <p className={cx("tnum font-semibold tracking-[-0.01em]", size === "lg" ? "font-display text-3xl sm:text-4xl" : "text-lg")}>
      {formatPrice(price)}
    </p>
  );
}
