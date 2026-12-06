export type Industry = "tech" | "gaming" | "esports";

export const INDUSTRY_ORDER: Industry[] = ["tech", "gaming", "esports"];

// Unknown or missing industries sort last
export const industryRank = (industry?: string) => {
  const i = INDUSTRY_ORDER.indexOf(industry as Industry);
  return i === -1 ? INDUSTRY_ORDER.length : i;
};
