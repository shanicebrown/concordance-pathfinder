/**
 * Three-tier ranking for employer and program results.
 *
 * Tier 1 — Concordance partners (always first, badged "Concordance Partner")
 * Tier 2 — Known fair-chance employers / verified public workforce programs (no badge)
 * Tier 3 — New / unverified (last, badged "Not yet verified", logged as a lead)
 */
export type Tier = 1 | 2 | 3;

export type TieredResult = {
  name: string;
  detail?: string;
  url?: string;
  contact?: string;
  role?: string;
  tier: Tier;
};

/** Organizations Concordance works with directly. Sourced from /resources. */
export const CONCORDANCE_PARTNERS = [
  "st. louis community college",
  "stlcc",
  "st. charles community college",
  "160 driving academy",
  "missouri credentialing board",
  "small business development center",
  "stl partnership",
  "st. louis small business empowerment center",
  "missouri apprentice connect",
  "concordance",
];

/** Public workforce systems and published fair-chance programs. Verified, not partners. */
export const KNOWN_FAIR_CHANCE = [
  "virginia works",
  "virginia has jobs",
  "virginia career works",
  "registered apprenticeship virginia",
  "virginia community college",
  "vccs",
  "community college workforce alliance",
  "fastforward",
  "goodwill",
  "dars",
  "department of veterans services",
  "vocational rehabilitation",
  "job corps",
  "american job center",
  "apprenticeship.gov",
  "department of labor",
];

export function classifyTier(name: string): Tier {
  const n = (name || "").toLowerCase();
  if (CONCORDANCE_PARTNERS.some((p) => n.includes(p))) return 1;
  if (KNOWN_FAIR_CHANCE.some((p) => n.includes(p))) return 2;
  return 3;
}

export function rankByTier<T extends { tier: Tier }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.tier - b.tier);
}

export const TIER3_COPY =
  "Concordance hasn't worked with this employer yet. Worth asking your coach about.";
