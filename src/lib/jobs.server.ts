/**
 * Job feed adapters. Both boards require partner credentials that Concordance
 * must obtain directly (Indeed's XML/API job feed, Honest Jobs' partner API).
 * Until those exist, the adapters report "not configured" instead of inventing
 * postings — a fake posting is worse than no posting for a participant.
 */

export type JobPosting = {
  id: string;
  title: string;
  company: string;
  location: string;
  snippet: string;
  url: string;
  postedAt?: string;
  source: "Indeed" | "Honest Jobs";
  fairChance?: boolean;
};

export type SourceResult = {
  source: "Indeed" | "Honest Jobs";
  configured: boolean;
  jobs: JobPosting[];
  error?: string;
};

function text(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  if (!m) return "";
  return m[1]
    .replace(/^<!\[CDATA\[/, "")
    .replace(/\]\]>$/, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Indeed partner XML feed. INDEED_FEED_URL is the full feed endpoint supplied
 * by Indeed; query/location are appended as q/l when the URL has no query yet.
 */
export async function fetchIndeed(query: string, location: string, limit: number): Promise<SourceResult> {
  const base = process.env["INDEED_FEED_URL"];
  if (!base) {
    return { source: "Indeed", configured: false, jobs: [], error: "Indeed partner feed URL not configured." };
  }
  try {
    const url = new URL(base);
    if (query) url.searchParams.set("q", query);
    if (location) url.searchParams.set("l", location);
    url.searchParams.set("limit", String(limit));
    const key = process.env["INDEED_FEED_KEY"];
    const res = await fetch(url.toString(), {
      headers: key ? { Authorization: `Bearer ${key}` } : undefined,
    });
    const body = await res.text();
    if (!res.ok) {
      return { source: "Indeed", configured: true, jobs: [], error: `Indeed feed error [${res.status}]: ${body.slice(0, 300)}` };
    }
    const blocks = body.match(/<job\b[\s\S]*?<\/job>/gi) ?? body.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
    const jobs: JobPosting[] = blocks.slice(0, limit).map((b, i) => ({
      id: text(b, "referencenumber") || text(b, "guid") || `indeed-${i}`,
      title: text(b, "title"),
      company: text(b, "company") || text(b, "source"),
      location: [text(b, "city"), text(b, "state")].filter(Boolean).join(", ") || text(b, "location"),
      snippet: text(b, "description").slice(0, 320),
      url: text(b, "url") || text(b, "link"),
      postedAt: text(b, "date") || text(b, "pubDate") || undefined,
      source: "Indeed",
    }));
    return { source: "Indeed", configured: true, jobs };
  } catch (e) {
    return { source: "Indeed", configured: true, jobs: [], error: e instanceof Error ? e.message : "Indeed feed request failed." };
  }
}

/** Honest Jobs partner API. Fair-chance by definition — every posting is flagged. */
export async function fetchHonestJobs(query: string, location: string, limit: number): Promise<SourceResult> {
  const key = process.env["HONEST_JOBS_API_KEY"];
  const base = process.env["HONEST_JOBS_API_URL"] || "https://api.honestjobs.com/v1/jobs";
  if (!key) {
    return { source: "Honest Jobs", configured: false, jobs: [], error: "Honest Jobs partner API key not configured." };
  }
  try {
    const url = new URL(base);
    if (query) url.searchParams.set("q", query);
    if (location) url.searchParams.set("location", location);
    url.searchParams.set("limit", String(limit));
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
    });
    const body = await res.text();
    if (!res.ok) {
      return { source: "Honest Jobs", configured: true, jobs: [], error: `Honest Jobs error [${res.status}]: ${body.slice(0, 300)}` };
    }
    const parsed = JSON.parse(body) as { data?: unknown[]; jobs?: unknown[]; results?: unknown[] };
    const rows = (parsed.data || parsed.jobs || parsed.results || []) as Record<string, any>[];
    const jobs: JobPosting[] = rows.slice(0, limit).map((r, i) => ({
      id: String(r.id ?? `honest-${i}`),
      title: String(r.title ?? r.job_title ?? ""),
      company: String(r.company ?? r.employer ?? r.company_name ?? ""),
      location: String(r.location ?? [r.city, r.state].filter(Boolean).join(", ")),
      snippet: String(r.description ?? r.summary ?? "").replace(/<[^>]+>/g, " ").slice(0, 320),
      url: String(r.url ?? r.apply_url ?? r.link ?? ""),
      postedAt: r.posted_at ? String(r.posted_at) : undefined,
      source: "Honest Jobs",
      fairChance: true,
    }));
    return { source: "Honest Jobs", configured: true, jobs };
  } catch (e) {
    return { source: "Honest Jobs", configured: true, jobs: [], error: e instanceof Error ? e.message : "Honest Jobs request failed." };
  }
}
