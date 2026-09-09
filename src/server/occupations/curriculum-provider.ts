import { CAREER_FIELDS } from "@/data/curriculum";
import { careerOneStopWageUrl } from "./careeronestop";
import type { FieldSummary, Occupation, OccupationProvider } from "./types";

/**
 * Concordance's own Career Exploration Workbook, verbatim. Every string comes
 * from src/data/curriculum.ts — nothing here is invented or supplemented, and
 * no wage figure is ever produced.
 */

function toOccupation(fieldId: string, role: string, location: string): Occupation | null {
  const field = CAREER_FIELDS.find((f) => f.id === fieldId);
  if (!field) return null;
  const row = field.rows.find((r) => r.role.toLowerCase() === role.toLowerCase());
  if (!row) return null;
  return {
    role: row.role,
    fieldId: field.id,
    fieldName: field.name,
    fieldBlurb: field.blurb,
    education: row.education,
    training: row.training,
    duration: row.duration,
    relatedRoles: field.rows.filter((r) => r.role !== row.role).map((r) => r.role),
    wage: null,
    wageLookupUrl: careerOneStopWageUrl(row.role, location),
  };
}

export const curriculumProvider: OccupationProvider = {
  name: "curriculum",
  isConfigured() {
    return true;
  },

  listFields(): FieldSummary[] {
    return CAREER_FIELDS.map((f) => ({ id: f.id, name: f.name, blurb: f.blurb, roles: f.rows.map((r) => r.role) }));
  },

  search(query: string, location: string): Occupation[] {
    const q = query.trim().toLowerCase();
    const out: Occupation[] = [];
    for (const field of CAREER_FIELDS) {
      for (const row of field.rows) {
        const haystack = `${row.role} ${field.name} ${row.training.join(" ")}`.toLowerCase();
        if (!q || haystack.includes(q)) {
          const occ = toOccupation(field.id, row.role, location);
          if (occ) out.push(occ);
        }
      }
    }
    return out;
  },

  get(role: string, location: string): Occupation | null {
    for (const field of CAREER_FIELDS) {
      const hit = toOccupation(field.id, role, location);
      if (hit) return hit;
    }
    return null;
  },
};
