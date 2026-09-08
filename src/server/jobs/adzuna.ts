import type { JobPosting, JobProvider, JobQuery } from "./types";

/**
 * Adzuna adapter.
 *
 * Env: ADZUNA_APP_ID, ADZUNA_APP_KEY, optional ADZUNA_COUNTRY (default "us").
 * Read inside the methods — env is injected per request on the edge runtime.
 */

type AdzunaResult = {
  id?: string | number;
  title?: string;
  description?: string;
  redirect_url?: string;
  created?: string;
  company?: { display_name?: string };
  location?: { display_name?: string };
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted?: string | number;
};

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Only returns text when Adzuna reports a real, non-predicted salary.
 * Predicted/estimated figures are dropped: we never show pay a posting
 * does not itself contain.
 */
function salaryText(r: AdzunaResult): string | undefined {
  const predicted = String(r.salary_is_predicted ?? "0") === "1";
  if (predicted) return undefined;
  const fmt = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  if (r.salary_min && r.salary_max) {
    return r.salary_min === r.salary_max
      ? `${fmt(r.salary_min)} a year`
      : `${fmt(r.salary_min)} – ${fmt(r.salary_max)} a year`;
  }
  if (r.salary_min) return `From ${fmt(r.salary_min)} a year`;
  if (r.salary_max) return `Up to ${fmt(r.salary_max)} a year`;
  return undefined;
}

export const adzunaProvider: JobProvider = {
  name: "adzuna",

  isConfigured() {
    return Boolean(process.env["ADZUNA_APP_ID"] && process.env["ADZUNA_APP_KEY"]);
  },

  async search(q: JobQuery): Promise<JobPosting[]> {
    const appId = process.env["ADZUNA_APP_ID"];
    const appKey = process.env["ADZUNA_APP_KEY"];
    const country = (process.env["ADZUNA_COUNTRY"] || "us").toLowerCase();
    if (!appId || !appKey) throw new Error("Adzuna is not configured.");

    const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`);
    url.searchParams.set("app_id", appId);
    url.searchParams.set("app_key", appKey);
    url.searchParams.set("results_per_page", String(Math.min(50, Math.max(1, q.limit))));
    url.searchParams.set("content-type", "application/json");
    if (q.query) url.searchParams.set("what", q.query);
    if (q.location) url.searchParams.set("where", q.location);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let res: Response;
    try {
      res = await fetch(url.toString(), { headers: { Accept: "application/json" }, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Adzuna error [${res.status}]: ${body.slice(0, 200)}`);
    }
    const parsed = (await res.json()) as { results?: AdzunaResult[] };
    return (parsed.results ?? []).map((r, i) => ({
      id: String(r.id ?? `adzuna-${i}`),
      title: r.title ? stripHtml(r.title) : "Untitled role",
      employer: r.company?.display_name?.trim() || "Employer not listed",
      location: r.location?.display_name?.trim() || "",
      description: stripHtml(r.description ?? ""),
      url: r.redirect_url ?? "",
      postedDate: r.created ?? "",
      salaryText: salaryText(r),
    }));
  },
};
