const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/** Whole tugrik, written as ₮129,000. */
export function formatPrice(value: number): string {
  return `₮${priceFormatter.format(Math.round(value))}`;
}

/** "20000" → "20,000" for price inputs. Anything that isn't a digit is dropped. */
export function groupDigits(value: string): string {
  return value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 91031616 → 9103 1616 */
export function formatPhone(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(-8);
  return d.length === 8 ? `${d.slice(0, 4)} ${d.slice(4)}` : digits;
}

// Browsers often lack Mongolian date data, so build "2026.12.25 14:30" from parts
// that every engine supports. Always Ulaanbaatar time.
const dateParts = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Ulaanbaatar",
});

export function formatDate(iso: string): string {
  const parts = Object.fromEntries(dateParts.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`;
}

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
