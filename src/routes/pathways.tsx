import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MapPin, Building2, Search, ExternalLink } from "lucide-react";
import { searchJobs } from "@/lib/jobs.functions";
import type { JobPosting, SourceResult } from "@/lib/jobs.server";
import { classifyTier, rankByTier } from "@/lib/tiers";
import { TierBadge } from "@/components/TieredResults";

export const Route = createFileRoute("/pathways")({
  head: () => ({
    meta: [
      { title: "Job Board — Concordance Career Navigator" },
      { name: "description", content: "Live openings from Honest Jobs and Indeed, with Concordance partner employers listed first." },
      { property: "og:title", content: "Job Board — Concordance Career Navigator" },
      { property: "og:description", content: "Search real openings from Honest Jobs and Indeed, partner employers first." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function JobCard({ job }: { job: JobPosting }) {
  const tier = classifyTier(job.company);
  return (
    <article className="border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl">{job.title || "Untitled role"}</h3>
        <TierBadge tier={tier} />
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
        {job.company && (
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-4 w-4" />
            {job.company}
          </span>
        )}
        {job.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {job.location}
          </span>
        )}
        <span className="uppercase tracking-[0.08em] text-[11px] self-center">{job.source}</span>
        {job.fairChance && <span className="text-[11px] uppercase tracking-[0.08em] self-center">Fair-chance employer</span>}
      </div>
      {job.snippet && <p className="mt-3 max-w-[68ch] text-sm text-muted-foreground">{job.snippet}</p>}
      {job.url && (
        <a href={job.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 bg-cta text-sm">
          View & apply <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </article>
  );
}

function Page() {
  const run = useServerFn(searchJobs);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [sources, setSources] = useState<SourceResult[] | null>(null);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await run({ data: { query, location, limit: 25 } });
      setSources(res.sources);
    } finally {
      setBusy(false);
    }
  }

  const jobs = (sources ?? []).flatMap((s) => s.jobs);
  const ranked = rankByTier(jobs.map((j) => ({ ...j, tier: classifyTier(j.company) })));
  const unconfigured = (sources ?? []).filter((s) => !s.configured);
  const errored = (sources ?? []).filter((s) => s.configured && s.error);

  return (
    <div className="max-w-[1200px] mx-auto px-6 section-rhythm">
      <h1 className="t-h2">Job Board</h1>
      <p className="mt-4 measure text-muted-foreground">
        Live openings pulled from Honest Jobs and Indeed. Concordance partner employers are listed first.
      </p>

      <form onSubmit={go} className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Job title or keyword (e.g. warehouse)"
          className="border border-input bg-background px-3 py-3 text-[15px]"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or ZIP"
          className="border border-input bg-background px-3 py-3 text-[15px]"
        />
        <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 bg-cta disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {busy ? "Searching…" : "Search jobs"}
        </button>
      </form>

      {unconfigured.length > 0 && (
        <div className="mt-8 border border-border bg-card p-5">
          <h2 className="font-display text-xl">Feed access still needed</h2>
          <p className="mt-2 measure text-sm text-muted-foreground">
            These boards require partner credentials from the provider. Once Concordance has them, add them and this board
            fills with live postings — nothing else has to change.
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {unconfigured.map((s) => (
              <li key={s.source}>
                <strong className="text-foreground">{s.source}</strong> — {s.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {errored.length > 0 && (
        <div className="mt-6 border border-border bg-card p-5 text-sm text-muted-foreground">
          {errored.map((s) => (
            <p key={s.source}>
              <strong className="text-foreground">{s.source}</strong>: {s.error}
            </p>
          ))}
        </div>
      )}

      {sources && ranked.length === 0 && unconfigured.length === 0 && errored.length === 0 && (
        <p className="mt-8 text-muted-foreground">No openings matched that search. Try a broader title or a nearby city.</p>
      )}

      {ranked.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {ranked.map((j) => (
            <JobCard key={`${j.source}-${j.id}`} job={j} />
          ))}
        </div>
      )}
    </div>
  );
}
