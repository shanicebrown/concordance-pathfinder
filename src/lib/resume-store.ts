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

const KEY = "concordance:resume";
const ASSESS_KEY = "concordance:assessment";

export function loadResume(): ResumeData | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}
export function saveResume(r: ResumeData) {
  localStorage.setItem(KEY, JSON.stringify(r));
}
export function loadAssessment(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ASSESS_KEY);
}
export function saveAssessment(text: string) {
  localStorage.setItem(ASSESS_KEY, text);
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
