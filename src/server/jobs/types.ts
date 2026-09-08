/**
 * Provider-neutral job search contract.
 *
 * Nothing provider-specific may leak past this file: components and server
 * functions only ever see `JobPosting` and `JobProvider`.
 */

export type JobPosting = {
  id: string;
  title: string;
  employer: string;
  location: string;
  description: string;
  url: string;
  postedDate: string;
  /** Only ever the pay text the posting itself contains. Never an estimate. */
  salaryText?: string;
};

export type JobQuery = {
  query: string;
  location: string;
  limit: number;
};

export type JobProvider = {
  /** Stable machine name, e.g. "adzuna". */
  name: string;
  /** False when required environment variables are missing. */
  isConfigured(): boolean;
  search(q: JobQuery): Promise<JobPosting[]>;
};

export type JobSearchResult = {
  provider: string;
  jobs: JobPosting[];
  /** Results came from the server-side cache rather than a fresh API call. */
  cached: boolean;
  /** Daily provider call ceiling reached; cached results served instead. */
  rateLimited: boolean;
  /** Provider unavailable or unconfigured. */
  error?: string;
};
