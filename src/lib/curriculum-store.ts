/**
 * Session-only notes captured inside the resume curriculum steps.
 *
 * KIOSK RULE: nothing is written to disk, localStorage, or a server. Values
 * live in memory for this browsing session only and are gone on refresh.
 */
export type NamedSkill = { skill: string; how: string };
export type ReferenceEntry = { name: string; title: string; email: string; phone: string };

export type CurriculumNotes = {
  skills: NamedSkill[];
  references: ReferenceEntry[];
};

function empty(): CurriculumNotes {
  return {
    skills: Array.from({ length: 5 }, () => ({ skill: "", how: "" })),
    references: Array.from({ length: 3 }, () => ({ name: "", title: "", email: "", phone: "" })),
  };
}

let notes: CurriculumNotes = empty();

export function getCurriculumNotes(): CurriculumNotes {
  return notes;
}

export function saveNamedSkills(skills: NamedSkill[]) {
  notes = { ...notes, skills };
}

export function saveReferences(references: ReferenceEntry[]) {
  notes = { ...notes, references };
}

export function filledSkills(): NamedSkill[] {
  return notes.skills.filter((s) => s.skill.trim());
}

export function filledReferences(): ReferenceEntry[] {
  return notes.references.filter((r) => r.name.trim());
}

/** Plain-text block appended to a downloaded resume when references exist. */
export function referencesBlock(): string {
  const rows = filledReferences();
  if (!rows.length) return "";
  const lines = rows.map((r) =>
    [r.name, r.title, r.email, r.phone].map((v) => v.trim()).filter(Boolean).join(" · "),
  );
  return `\n\n## References\n\n${lines.map((l) => `- ${l}`).join("\n")}`;
}

export function clearCurriculumNotes() {
  notes = empty();
}
