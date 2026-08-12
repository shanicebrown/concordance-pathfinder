/**
 * Local persistence for the Career Exploration coach-conversation prep sheet
 * and the researched Action Plan. Survives refresh. No account required.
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

const PREP_KEY = "concordance:coach-prep";
const PLAN_KEY = "concordance:action-plan";

export function loadPrep(): CoachPrep | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(PREP_KEY) || "null");
  } catch {
    return null;
  }
}

export function savePrep(p: CoachPrep) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PREP_KEY, JSON.stringify(p));
}

export function loadActionPlan(): { plan: string; research: string | null; savedAt: string } | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(PLAN_KEY) || "null");
  } catch {
    return null;
  }
}

export function saveActionPlan(v: { plan: string; research: string | null }) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PLAN_KEY, JSON.stringify({ ...v, savedAt: new Date().toISOString() }));
}
