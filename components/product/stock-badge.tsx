import { stockLabel, stockState } from "@/lib/data/types";
import { cx } from "@/lib/format";

export function StockBadge({ stock, tone = "paper", showCount = false }: { stock: number; tone?: "paper" | "dark"; showCount?: boolean }) {
  const state = stockState(stock);
  const dot = {
    in: "bg-dot-ok",
    low: "bg-dot-warn",
    out: "bg-rule-red",
  }[state];
  const text =
    tone === "paper"
      ? { in: "text-ok-paper", low: "text-warn-paper", out: "text-danger-paper" }[state]
      : { in: "text-accent", low: "text-warn", out: "text-danger" }[state];
  return (
    <p className={cx("inline-flex flex-wrap items-center gap-x-2 text-sm font-medium [&>span]:whitespace-nowrap", text)}>
      <span className={cx("size-2 shrink-0 rounded-full", dot)} aria-hidden />
      <span>{stockLabel[state]}</span>
      {showCount && state !== "out" ? <span className="tnum">· {stock} ширхэг</span> : null}
    </p>
  );
}
