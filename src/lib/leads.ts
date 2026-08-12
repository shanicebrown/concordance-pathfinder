/**
 * New Employer Leads log.
 *
 * Every Tier 3 (new / unverified) employer or program a participant surfaces is
 * recorded here so a Concordance relationship manager can pursue it as a
 * potential new partnership.
 *
 * NOTE / INPUT NEEDED: there is no retrieval path yet. Who sees this list and
 * how they access it was not specified, so no staff-facing view is built.
 * Storage is local-only for this pass (auth is deliberately not added yet);
 * the shape below is designed to move to a server table without rework.
 */
export type EmployerLead = {
  id: string;
  employer: string;
  source: string;
  role: string;
  date: string;
};

const KEY = "concordance:employer-leads";

export function loadLeads(): EmployerLead[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function logLead(lead: Omit<EmployerLead, "id" | "date">) {
  if (typeof window === "undefined") return;
  const name = lead.employer.trim();
  if (!name) return;
  const all = loadLeads();
  const dupe = all.some(
    (l) => l.employer.toLowerCase() === name.toLowerCase() && l.role === lead.role,
  );
  if (dupe) return;
  all.push({
    ...lead,
    employer: name,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: new Date().toISOString(),
  });
  localStorage.setItem(KEY, JSON.stringify(all.slice(-500)));
}

export function logLeads(leads: Omit<EmployerLead, "id" | "date">[]) {
  leads.forEach(logLead);
}
