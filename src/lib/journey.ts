export type Phase = "exploration" | "crt";

export type JourneyStep = {
  n: number;
  key: string;
  to: string;
  label: string;
  blurb: string;
  phase: Phase;
};

export const PHASE_LABEL: Record<Phase, string> = {
  exploration: "Week 1 — Career Exploration",
  crt: "Weeks 2–4 — Career Readiness Training",
};

/**
 * The program order Concordance actually runs. Nothing here is locked — a
 * participant can start anywhere, and there is no stored progress to track.
 */
export const JOURNEY: JourneyStep[] = [
  { n: 1, key: "exploration", to: "/career-exploration", label: "Career Exploration", blurb: "Five 45-minute sessions in one week — what a career is and what fits you.", phase: "exploration" },
  { n: 2, key: "assessment", to: "/assessment", label: "Assessment", blurb: "See how your preferences line up with Concordance's career fields.", phase: "exploration" },
  { n: 3, key: "research", to: "/career-research", label: "Career Research", blurb: "Look up a job: what it is, what training it takes, what it pays.", phase: "exploration" },
  { n: 4, key: "prep", to: "/prep", label: "1:1 Prep", blurb: "Get ready for the one-on-one with your career coach.", phase: "exploration" },
  { n: 5, key: "resume", to: "/resume", label: "Resume", blurb: "Learn how a resume works, then build yours.", phase: "crt" },
  { n: 6, key: "cover-letter", to: "/cover-letter", label: "Cover Letter", blurb: "What a cover letter is for, then write one from your resume.", phase: "crt" },
  { n: 7, key: "interview", to: "/mock-interview", label: "Mock Interview", blurb: "Practice out loud and get honest coaching.", phase: "crt" },
  { n: 8, key: "action-plan", to: "/action-plan", label: "Action Plan", blurb: "Lock in your 30/60/90-day plan.", phase: "exploration" },
];

export function stepFor(pathname: string): JourneyStep | undefined {
  return JOURNEY.find((s) => s.to === pathname);
}

export function nextStep(n: number): JourneyStep | undefined {
  return JOURNEY.find((s) => s.n === n + 1);
}
