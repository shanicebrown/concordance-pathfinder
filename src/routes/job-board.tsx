import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Building2,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
} from "lucide-react";
import { searchJobBoard } from "@/lib/job-board.functions";
import type { JobPosting, JobSearchResult } from "@/server/jobs/types";
import { AtsCheck } from "@/components/AtsCheck";
import { loadSavedJobs, saveJob, removeSavedJob, useAsTarget } from "@/lib/saved-jobs";
import { loadResume } from "@/lib/resume-store";

export const Route = createFileRoute("/job-board")({
  head: () => ({
    meta: [
      { title: "Job Board — Concordance Career Navigator" },
      { name: "description", content: "Search current openings by job title and city, check how your resume matches, and save postings to work from." },
      { property: "og:title", content: "Job Board — Concordance Career Navigator" },
      { property: "og:description", content: "Search current openings, check your resume match, and save postings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const PRESETS = ["Warehouse", "Forklift", "Landscaping", "Kitchen", "Animal Care", "Maintenance", "Custodial"];

function postedLabel(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days < 30) return `Posted ${days} days ago`;
  return `Posted ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
}

function KnowYourRights() {
  const [open, setOpen] = useState(true);
  return (
    <section className="mt-8 border border-border bg-secondary">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 px-5 py-3 text-left"
      >
        <h2 className="font-display text-xl">Know your rights in St. Louis</h2>
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-3 px-5 pb-5 text-sm measure">
          <p>
            St. Louis City Ordinance 71074 covers private employers with 10 or more employees. They cannot ask about your
            criminal history until they've decided you're otherwise qualified for the job. Employers who break this rule
            repeatedly can lose their business license.
          </p>
          <p>
            An employer may still ask later in the process, and may still run a background check. Your career coach can help
            you prepare for that conversation.
          </p>
        </div>
      )}
    </section>
  );
}

function JobCard({
  job,
  saved,
  onToggleSave,
}: {
  job: JobPosting;
  saved: boolean;
  onToggleSave: (job: JobPosting) => void;
}) {
  const posted = postedLabel(job.postedDate);
  return (
    <article className="border border-border bg-card p-5">
      <h3 className="font-display text-xl">{job.title}</h3>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Building2 className="h-4 w-4" />
          {job.employer}
        </span>
        {job.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {job.location}
          </span>
        )}
        {posted && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {posted}
          </span>
        )}
      </div>
      {job.salaryText && <p className="mt-2 text-sm font-medium">{job.salaryText}</p>}
      {job.description && (
        <p className="mt-3 measure text-sm text-muted-foreground">{job.description.slice(0, 280)}…</p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 bg-cta px-4 text-sm"
          >
            View and apply <ExternalLink className="h-4 w-4" />
          </a>
        )}
        <button
          type="button"
          onClick={() => onToggleSave(job)}
          className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm font-medium"
        >
          {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          {saved ? "Saved" : "Save this job"}
        </button>
      </div>
      <AtsCheck jobDescription={job.description} targetRole={job.title} />
    </article>
  );
}

function Page() {
  const run = useServerFn(searchJobBoard);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<JobSearchResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<JobPosting[]>([]);

  useEffect(() => {
    setSaved(loadSavedJobs());
    const city = loadResume()?.location;
    if (city) setLocation(city);
  }, []);

  async function go(term?: string) {
    const q = term ?? query;
    if (term !== undefined) setQuery(term);
    setBusy(true);
    setFailed(false);
    try {
      const res = await run({ data: { query: q, location, limit: 20 } });
      setResult(res);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  function toggleSave(job: JobPosting) {
    const isSaved = saved.some((j) => j.id === job.id);
    setSaved(isSaved ? removeSavedJob(job.id) : saveJob(job));
    if (!isSaved) useAsTarget(job);
  }

  const jobs = result?.jobs ?? [];

  return (
    <div className="mx-auto max-w-[1200px] px-6 section-rhythm">
      <h1 className="t-h2">Job Board</h1>
      <p className="mt-4 measure text-muted-foreground">
        Search current openings by job title and city. Only your search words and location are sent out — nothing about you.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void go();
        }}
        className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Job title or keyword"
          aria-label="Job title or keyword"
          className="min-h-[48px] border border-input bg-background px-3 text-[15px]"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or ZIP"
          aria-label="City or ZIP"
          className="min-h-[48px] border border-input bg-background px-3 text-[15px]"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-cta px-5 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {busy ? "Searching…" : "Search jobs"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => void go(p)}
            className="min-h-[40px] rounded-full border border-input bg-background px-4 text-sm"
          >
            {p}
          </button>
        ))}
      </div>

      {saved.length > 0 && (
        <section className="mt-8 border border-border bg-card p-5">
          <h2 className="font-display text-xl">Jobs you saved</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your most recent save is the posting the Resume and Cover Letter tabs write toward.
          </p>
          <ul className="mt-3 space-y-3">
            {saved.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <div>
                  <p className="font-medium">{j.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {j.employer}
                    {j.location ? ` · ${j.location}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-sm">
                  <button type="button" onClick={() => useAsTarget(j)} className="min-h-[40px] border border-input bg-background px-3">
                    Use for my resume
                  </button>
                  {j.url && (
                    <a href={j.url} target="_blank" rel="noreferrer" className="min-h-[40px] border border-input bg-background px-3 leading-[40px]">
                      Open
                    </a>
                  )}
                  <button type="button" onClick={() => setSaved(removeSavedJob(j.id))} className="min-h-[40px] px-2 text-muted-foreground underline">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <KnowYourRights />

      {result?.rateLimited && (
        <p className="mt-6 border border-border bg-secondary p-4 text-sm">
          Showing recent results. New searches available tomorrow.
        </p>
      )}

      {(failed || (result?.error && jobs.length === 0)) && (
        <div className="mt-6 border border-border bg-secondary p-4 text-sm measure">
          <p>The job feed isn't answering right now. Your saved work is safe — try again in a few minutes, or look on the sites below.</p>
        </div>
      )}

      {result?.error && jobs.length > 0 && (
        <p className="mt-6 border border-border bg-secondary p-4 text-sm">
          Showing recent results while the job feed catches up.
        </p>
      )}

      {busy && (
        <p className="mt-8 inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Looking for openings…
        </p>
      )}

      {!busy && result && jobs.length === 0 && !result.error && (
        <p className="mt-8 measure text-muted-foreground">No matches for that search. Try a different job title, or widen your location.</p>
      )}

      {!busy && !result && !failed && (
        <p className="mt-8 measure text-muted-foreground">
          Start with a job title, or tap one of the buttons above.
        </p>
      )}

      {jobs.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {jobs.map((j) => (
            <JobCard key={j.id} job={j} saved={saved.some((s) => s.id === j.id)} onToggleSave={toggleSave} />
          ))}
        </div>
      )}

      <section className="mt-12 border-t border-border pt-6">
        <h2 className="font-display text-xl">Other places to look</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <a href="https://www.indeed.com/" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm">
            Indeed <ExternalLink className="h-4 w-4" />
          </a>
          <a href="https://www.honestjobs.com/" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm">
            Honest Jobs <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
