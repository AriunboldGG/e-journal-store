import { stockLabel, stockState } from "@/lib/data/types";
import { cx } from "@/lib/format";

export function StockBadge({ stock, tone = "paper", showCount = false }: { stock: number; tone?: "paper" | "dark"; showCount?: boolean }) {
  const state = stockState(stock);
  const dot = {
    in: "bg-[#2f9e55]",
    low: "bg-[#d99a1e]",
    out: "bg-rule-red",
  }[state];
  const text =
    tone === "paper"
      ? { in: "text-ok-paper", low: "text-warn-paper", out: "text-danger-paper" }[state]
      : { in: "text-accent", low: "text-warn", out: "text-danger" }[state];
  return (
    <p className={cx("inline-flex items-center gap-2 text-sm font-medium", text)}>
      <span className={cx("size-2 shrink-0 rounded-full", dot)} aria-hidden />
      {stockLabel[state]}
      {showCount && state === "low" ? <span className="tnum">· {stock} ширхэг</span> : null}
    </p>
  );
}
