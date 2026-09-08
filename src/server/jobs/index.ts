import { adzunaProvider } from "./adzuna";
import { careerOneStopProvider } from "./careeronestop";
import { usaJobsProvider } from "./usajobs";
import type { JobPosting, JobProvider, JobQuery, JobSearchResult } from "./types";

/**
 * Provider selection, server-side caching, and the daily call ceiling.
 *
 * Swap providers with the JOBS_PROVIDER env var — no component or server
 * function changes required.
 */

const PROVIDERS: Record<string, JobProvider> = {
  adzuna: adzunaProvider,
  careeronestop: careerOneStopProvider,
  usajobs: usaJobsProvider,
};

export function getProvider(): JobProvider {
  const name = (process.env["JOBS_PROVIDER"] || "adzuna").toLowerCase();
  return PROVIDERS[name] ?? adzunaProvider;
}

const CACHE_TTL_MS = Number(process.env["JOBS_CACHE_MINUTES"] || 30) * 60_000;

type Entry = { jobs: JobPosting[]; at: number };
const cache = new Map<string, Entry>();

/** Per-process daily counter. Resets on the UTC day boundary. */
const counter = { day: "", calls: 0 };

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function dailyCap(): number {
  return Number(process.env["JOBS_DAILY_CALL_LIMIT"] || 200);
}

function keyOf(provider: string, q: JobQuery): string {
  return `${provider}|${q.query.trim().toLowerCase()}|${q.location.trim().toLowerCase()}|${q.limit}`;
}

export async function searchJobsCached(q: JobQuery): Promise<JobSearchResult> {
  const provider = getProvider();
  const key = keyOf(provider.name, q);
  const hit = cache.get(key);
  const fresh = hit && Date.now() - hit.at < CACHE_TTL_MS;

  if (fresh) return { provider: provider.name, jobs: hit.jobs, cached: true, rateLimited: false };

  if (!provider.isConfigured()) {
    return {
      provider: provider.name,
      jobs: hit?.jobs ?? [],
      cached: Boolean(hit),
      rateLimited: false,
      error: "The job feed is not connected yet.",
    };
  }

  if (counter.day !== today()) {
    counter.day = today();
    counter.calls = 0;
  }
  if (counter.calls >= dailyCap()) {
    return {
      provider: provider.name,
      jobs: hit?.jobs ?? [],
      cached: Boolean(hit),
      rateLimited: true,
    };
  }

  try {
    counter.calls += 1;
    const jobs = await provider.search(q);
    cache.set(key, { jobs, at: Date.now() });
    return { provider: provider.name, jobs, cached: false, rateLimited: false };
  } catch (e) {
    return {
      provider: provider.name,
      jobs: hit?.jobs ?? [],
      cached: Boolean(hit),
      rateLimited: false,
      error: e instanceof Error ? e.message : "The job feed did not respond.",
    };
  }
}

export type { JobPosting, JobProvider, JobQuery, JobSearchResult } from "./types";
