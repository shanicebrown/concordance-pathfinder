import { useEffect, useMemo } from "react";
import { classifyTier, rankByTier, TIER3_COPY, type Tier } from "@/lib/tiers";
import { logLeads } from "@/lib/leads";

export type ResearchOption = {
  name: string;
  kind?: string;
  detail?: string;
  address?: string;
  cost?: string;
  timeline?: string;
  url?: string;
  confidence?: string;
};

export function TierBadge({ tier }: { tier: Tier }) {
  if (tier === 1)
    return (
      <span className="shrink-0 border border-primary/40 bg-secondary px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-primary">
        Concordance Partner
      </span>
    );
  if (tier === 3)
    return (
      <span className="shrink-0 border border-rule px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-ink-muted">
        Not yet verified
      </span>
    );
  return null;
}

/**
 * Renders researched employers/programs in the three-tier order and logs every
 * Tier 3 result to the New Employer Leads list for a relationship manager.
 */
export function TieredResults({
  options,
  source,
  role,
}: {
  options: ResearchOption[];
  source: string;
  role: string;
}) {
  const ranked = useMemo(
    () =>
      rankByTier(
        options.map((o) => ({
          ...o,
          tier: (o.confidence === "low" ? 3 : classifyTier(o.name)) as Tier,
        })),
      ),
    [options],
  );

  useEffect(() => {
    const tier3 = ranked.filter((r) => r.tier === 3);
    if (tier3.length) logLeads(tier3.map((r) => ({ employer: r.name, source, role })));
  }, [ranked, source, role]);

  if (!ranked.length) return null;

  return (
    <div className="mt-6">
      <h2 className="font-display text-2xl">Programs & employers to look at</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Concordance partners come first. Anything marked “Not yet verified” is worth checking with your coach.
      </p>
      <ul className="mt-4 space-y-3">
        {ranked.map((r, i) => (
          <li key={`${r.name}-${i}`} className="border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="font-medium">{r.name}</div>
              <TierBadge tier={r.tier} />
            </div>
            {r.detail && <p className="mt-1 text-sm text-ink-muted">{r.detail}</p>}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
              {r.kind && <span className="uppercase tracking-[0.08em]">{r.kind}</span>}
              {r.address && <span>{r.address}</span>}
              {r.cost && <span>Cost: {r.cost}</span>}
              {r.timeline && <span>Timeline: {r.timeline}</span>}
              {r.url && (
                <a className="text-primary underline" href={r.url} target="_blank" rel="noreferrer">
                  Website
                </a>
              )}
            </div>
            {r.tier === 3 && <p className="mt-2 text-sm text-ink-muted">{TIER3_COPY}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
