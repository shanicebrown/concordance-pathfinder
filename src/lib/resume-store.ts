/**
 * Session-only storage for the resume and assessment summary.
 *
 * KIOSK RULE: nothing is written to disk, localStorage, or a server. Values
 * live in memory for this browsing session only and are gone on refresh.
 */
export type ResumeData = {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
  workHistory?: { title: string; employer: string; dates: string; bullets: string[] }[];
  education?: { school: string; degree: string; dates: string }[];
  skills?: string[];
  certifications?: string[];
};

let resume: ResumeData | null = null;
let assessment: string | null = null;

export function loadResume(): ResumeData | null {
  return resume;
}
export function saveResume(r: ResumeData) {
  resume = r;
}
export function loadAssessment(): string | null {
  return assessment;
}
export function saveAssessment(text: string) {
  assessment = text;
}

export function emptyResume(): ResumeData {
  return {
    name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    workHistory: [],
    education: [],
    skills: [],
    certifications: [],
  };
}

/** Wipes the resume and assessment for this session. */
export function clearResumeStore() {
  resume = null;
  assessment = null;
}
