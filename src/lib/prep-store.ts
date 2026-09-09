/**
 * Session-only storage for the Career Exploration coach-conversation prep sheet
 * and the researched Action Plan.
 *
 * KIOSK RULE: nothing is written to disk, localStorage, or a server. Values
 * live in memory for this browsing session and disappear on refresh or close,
 * so the next person on a shared computer never sees the previous person's work.
 */
export type CoachPrep = {
  career: string;
  why: string;
  have: string;
  gaps: string;
  questions: string[];
  wantToLeaveWith: string;
  updatedAt: string;
};

let prep: CoachPrep | null = null;
let actionPlan: { plan: string; research: string | null; savedAt: string } | null = null;
let jobTarget: JobTarget | null = null;
let letterDraft: string | null = null;

export function loadPrep(): CoachPrep | null {
  return prep;
}

export function savePrep(p: CoachPrep) {
  prep = p;
}

export function loadActionPlan(): { plan: string; research: string | null; savedAt: string } | null {
  return actionPlan;
}

export function saveActionPlan(v: { plan: string; research: string | null }) {
  actionPlan = { ...v, savedAt: new Date().toISOString() };
}

/** Target job posting a participant is writing toward, reused by the cover letter offer. */
export type JobTarget = { jobTitle: string; employer: string; jobDescription: string };

export function loadJobTarget(): JobTarget | null {
  return jobTarget;
}
export function saveJobTarget(t: JobTarget) {
  jobTarget = t;
}

/** Draft cover letter generated from the resume. Editable, regenerable. */
export function loadLetterDraft(): string | null {
  return letterDraft;
}
export function saveLetterDraft(v: string) {
  letterDraft = v;
}

/** Wipes the prep sheet, action plan, job target and letter draft for this session. */
export function clearPrepStore() {
  prep = null;
  actionPlan = null;
  jobTarget = null;
  letterDraft = null;
}
