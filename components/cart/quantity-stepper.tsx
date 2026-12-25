"use client";

import { Minus, Plus } from "lucide-react";
import { cx } from "@/lib/format";

type Props = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  tone?: "dark" | "paper";
  size?: "md" | "sm";
};

export function QuantityStepper({ value, max, onChange, label, tone = "dark", size = "md" }: Props) {
  const h = size === "sm" ? "h-11" : "h-12";
  const btn = cx(
    "inline-flex w-11 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    tone === "paper" ? "hover:bg-paper-2" : "hover:bg-surface",
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cx(
        "inline-flex items-center rounded-full border px-0.5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
        h,
        tone === "paper"
          ? "border-paper-line bg-paper text-paper-ink outline-paper-focus"
          : "border-line bg-surface-2 text-text outline-accent",
      )}
    >
      <button
        type="button"
        className={cx(btn, h)}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Нэгээр хасах"
      >
        <Minus size={18} aria-hidden />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={value}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (Number.isFinite(n)) onChange(Math.max(1, Math.min(n, max)));
        }}
        aria-label="Тоо ширхэг"
        className="tnum h-full w-10 bg-transparent text-center font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        className={cx(btn, h)}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Нэгээр нэмэх"
      >
        <Plus size={18} aria-hidden />
      </button>
    </div>
  );
}
