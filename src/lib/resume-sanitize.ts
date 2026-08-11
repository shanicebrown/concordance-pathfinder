const PLACEHOLDERS = [
  "john doe", "jane doe", "your name", "n/a", "none", "unknown",
  "example@example.com", "john.doe@example.com", "jane.doe@example.com",
  "123-456-7890", "(123) 456-7890", "555-555-5555", "acme", "acme corp",
  "acme corporation", "company name", "employer name", "city, state",
];

function clean(v: unknown): string {
  if (typeof v !== "string") return "";
  const s = v.trim();
  if (!s) return "";
  if (PLACEHOLDERS.includes(s.toLowerCase())) return "";
  if (/example\.com$/i.test(s)) return "";
  return s;
}

function cleanList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map(clean).filter(Boolean);
}

export function sanitizeParsedResume(raw: any) {
  if (!raw || typeof raw !== "object") return null;
  const workHistory = (Array.isArray(raw.workHistory) ? raw.workHistory : [])
    .map((w: any) => ({
      title: clean(w?.title),
      employer: clean(w?.employer),
      dates: clean(w?.dates),
      bullets: cleanList(w?.bullets),
    }))
    .filter((w: any) => w.title || w.employer || w.bullets.length);

  const education = (Array.isArray(raw.education) ? raw.education : [])
    .map((e: any) => ({ school: clean(e?.school), degree: clean(e?.degree), dates: clean(e?.dates) }))
    .filter((e: any) => e.school || e.degree);

  const resume = {
    name: clean(raw.name),
    email: clean(raw.email),
    phone: clean(raw.phone),
    location: clean(raw.location),
    summary: clean(raw.summary),
    workHistory,
    education,
    skills: cleanList(raw.skills),
    certifications: cleanList(raw.certifications),
  };

  const hasAnything =
    resume.name || resume.email || resume.phone || resume.summary ||
    workHistory.length || education.length || resume.skills.length || resume.certifications.length;

  return hasAnything ? resume : null;
}
