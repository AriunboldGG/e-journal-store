"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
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
  // What is being typed, kept as written until the field is left.
  const [draft, setDraft] = useState<string | null>(null);
  const [capped, setCapped] = useState<number | null>(null); // the limit a typed number was cut to
  const over = draft !== null && Number(draft) > max;

  const step = (to: number) => {
    setDraft(null);
    setCapped(null);
    onChange(to);
  };
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft) || 1;
    setCapped(n > max ? max : null);
    setDraft(null);
    onChange(Math.max(1, Math.min(n, max)));
  };
  const btn = cx(
    "inline-flex w-11 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    tone === "paper" ? "hover:bg-paper-2" : "hover:bg-surface",
  );
  return (
    <div className="inline-flex flex-col gap-1.5">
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
        onClick={() => step(value - 1)}
        disabled={value <= 1}
        aria-label="Нэгээр хасах"
      >
        <Minus size={18} aria-hidden />
      </button>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={draft ?? String(value)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const text = e.target.value.replace(/\D/g, "").slice(0, 4);
          setDraft(text);
          setCapped(null);
          const n = Number(text);
          if (n >= 1 && n <= max) onChange(n);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        aria-label="Тоо ширхэг"
        className="tnum h-full w-14 bg-transparent text-center font-semibold focus:outline-none"
      />
      <button
        type="button"
        className={cx(btn, h)}
        onClick={() => step(value + 1)}
        disabled={value >= max}
        aria-label="Нэгээр нэмэх"
      >
        <Plus size={18} aria-hidden />
      </button>
    </div>
      <p role="status" className={cx("tnum max-w-44 text-sm empty:hidden", tone === "paper" ? "text-warn-paper" : "text-warn")}>
        {over || capped === max ? `Дээд тал нь ${max} ширхэг авах боломжтой.` : ""}
      </p>
    </div>
  );
}
