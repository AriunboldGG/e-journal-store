const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/** Whole tugrik, written as ₮129,000. */
export function formatPrice(value: number): string {
  return `₮${priceFormatter.format(Math.round(value))}`;
}

/** 91031616 → 9103 1616 */
export function formatPhone(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(-8);
  return d.length === 8 ? `${d.slice(0, 4)} ${d.slice(4)}` : digits;
}

const dateFormatter = new Intl.DateTimeFormat("mn-MN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ulaanbaatar",
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
