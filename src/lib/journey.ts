export type JourneyStep = {
  n: number;
  key: string;
  to: string;
  label: string;
  blurb: string;
};

export const JOURNEY: JourneyStep[] = [
  { n: 1, key: "exploration", to: "/assessment", label: "Career Exploration", blurb: "Discover what fits your strengths, interests, and goals." },
  { n: 2, key: "jobs", to: "/pathways", label: "Job Board", blurb: "Search live openings from Honest Jobs and Indeed, partners first." },
  { n: 3, key: "resume", to: "/resume", label: "Build Your Resume", blurb: "Upload, build, or start from a template — then run an ATS Check." },
  { n: 4, key: "job-match", to: "/job-match", label: "Job Match", blurb: "Compare your resume to a real posting and close the gaps." },
  { n: 5, key: "interview", to: "/mock-interview", label: "Mock Interview", blurb: "Practice out loud and get honest coaching." },
  { n: 6, key: "action-plan", to: "/action-plan", label: "Action Plan", blurb: "Lock in your 30/60/90-day plan." },
];

export function stepFor(pathname: string): JourneyStep | undefined {
  return JOURNEY.find((s) => s.to === pathname);
}

export function nextStep(n: number): JourneyStep | undefined {
  return JOURNEY.find((s) => s.n === n + 1);
}
