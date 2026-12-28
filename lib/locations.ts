import mongolia from "@/lib/data/mongolia.json";

export const capitalName = mongolia.capital.name;

const capitalDistricts = mongolia.capital.districts.map((d) => d.name);

/**
 * The capital and the 21 aimags, each with its districts or soums.
 * `value` is what an order stores: a capital district is its bare name,
 * a soum includes its aimag ("Архангай, Батцэнгэл сум") because soum names repeat.
 */
export const regions = [
  { name: capitalName, areas: capitalDistricts.map((name) => ({ name, value: name })) },
  ...mongolia.aimags.map((a) => ({
    name: a.name,
    areas: a.soums.map((name) => ({ name, value: `${a.name}, ${name} сум` })),
  })),
];

export const deliveryAreas = regions.flatMap((r) => r.areas.map((a) => a.value));

/** An order's stored area as shown to people. */
export function formatArea(value: string): string {
  return capitalDistricts.includes(value) ? `${value} дүүрэг` : value;
}
