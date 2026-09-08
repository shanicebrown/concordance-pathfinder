import type { JobPosting } from "@/server/jobs/types";
import { saveJobTarget } from "@/lib/prep-store";

/** Saved jobs live locally on the participant's own device. */
const KEY = "concordance:saved-jobs";

export function loadSavedJobs(): JobPosting[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as JobPosting[];
  } catch {
    return [];
  }
}

export function saveJob(job: JobPosting): JobPosting[] {
  const next = [job, ...loadSavedJobs().filter((j) => j.id !== job.id)].slice(0, 30);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function removeSavedJob(id: string): JobPosting[] {
  const next = loadSavedJobs().filter((j) => j.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

/** Makes this posting the target the Resume and Cover Letter tabs write toward. */
export function useAsTarget(job: JobPosting) {
  saveJobTarget({
    jobTitle: job.title,
    employer: job.employer,
    jobDescription: job.description,
  });
}
