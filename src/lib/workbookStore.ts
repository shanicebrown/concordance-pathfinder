/**
 * The ONLY place workbook answers are read or written.
 *
 * KIOSK RULE: answers live in memory for this browsing session only. Nothing
 * is written to localStorage, disk, or a server, so the next person on a
 * shared computer never sees the previous person's answers. Refreshing or
 * closing the page clears everything.
 */
import { useCallback, useEffect, useState } from "react";
import { INPUT_FIELD_IDS, SECTION_FIELDS, type SectionId } from "@/data/curriculum";

export type EducationRow = { school: string; received: string; dates: string };
export type ExperienceRow = { what: string };
export type ResearchRow = Record<string, string>;

export type WorkbookProgress = {
  /** Free-text answers keyed by question id. */
  text: Record<string, string>;
  /** "In my own words" definitions keyed by building block id. */
  ownWords: Record<string, string>;
  /** Building block ids, most important first. */
  ranking: string[];
  isv: { interests: string[]; strengths: string[]; values: string[] };
  education: EducationRow[];
  experience: ExperienceRow[];
  sort: { enjoyable: string[]; didNot: string[] };
  research: ResearchRow[];
  /** Sections the participant has opened — content-only sections complete on read. */
  visited: SectionId[];
  updatedAt: string;
};

export const EMPTY: WorkbookProgress = {
  text: {},
  ownWords: {},
  ranking: [],
  isv: { interests: [], strengths: [], values: [] },
  education: [],
  experience: [],
  sort: { enjoyable: [], didNot: [] },
  research: [],
  visited: [],
  updatedAt: "",
};

/** Session memory only — never persisted. */
let memory: WorkbookProgress | null = null;

export function get(): WorkbookProgress {
  if (!memory) memory = { ...EMPTY };
  return memory;
}

export function set(patch: Partial<WorkbookProgress>): WorkbookProgress {
  const next = { ...get(), ...patch, updatedAt: new Date().toISOString() };
  memory = next;
  return next;
}

export function clear(): WorkbookProgress {
  memory = { ...EMPTY };
  return memory;
}

/** Plain object for download. */
export function exportData(): WorkbookProgress {
  return get();
}

/* --------------------------- derived state --------------------------- */

function hasAnswer(d: WorkbookProgress, id: string): boolean {
  switch (id) {
    case "p19_ranking":
      return d.ranking.length === 5;
    case "p20_isv":
      return d.isv.interests.length + d.isv.strengths.length + d.isv.values.length > 0;
    case "p22_education":
      return d.education.some((r) => r.school.trim() || r.received.trim() || r.dates.trim());
    case "p22_experience":
      return d.experience.some((r) => r.what.trim());
    case "p22_sort":
      return d.sort.enjoyable.length + d.sort.didNot.length > 0;
    case "p40_research":
      return d.research.some((r) => Object.values(r).some((v) => (v || "").trim()));
    default:
      return !!(d.text[id] || "").trim();
  }
}

export function answeredCount(d: WorkbookProgress) {
  return INPUT_FIELD_IDS.filter((id) => hasAnswer(d, id)).length;
}

export function totalInputs() {
  return INPUT_FIELD_IDS.length;
}

export type Status = "not-started" | "in-progress" | "done";

export function sectionStatus(d: WorkbookProgress, id: SectionId): Status {
  const fields = SECTION_FIELDS[id];
  if (fields.length === 0) return d.visited.includes(id) ? "done" : "not-started";
  const done = fields.filter((f) => hasAnswer(d, f)).length;
  if (done === 0) return d.visited.includes(id) ? "in-progress" : "not-started";
  return done === fields.length ? "done" : "in-progress";
}

export const STATUS_LABEL: Record<Status, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  done: "Done",
};

/* ------------------------------- hook -------------------------------- */

export function useWorkbook() {
  const [data, setData] = useState<WorkbookProgress>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(get());
    setReady(true);
  }, []);

  const update = useCallback((patch: Partial<WorkbookProgress>) => {
    setData({ ...set(patch) });
  }, []);

  const setText = useCallback((id: string, value: string) => {
    setData({ ...set({ text: { ...get().text, [id]: value } }) });
  }, []);

  const reset = useCallback(() => {
    setData({ ...clear() });
  }, []);

  return { data, ready, update, setText, reset };
}

/** Single shared value: p.13 coach questions, reused by the coach prep sheet. */
export function getCoachQuestions() {
  return get().text["p13_coach_questions"] || "";
}
export function setCoachQuestions(v: string) {
  set({ text: { ...get().text, p13_coach_questions: v } });
}
