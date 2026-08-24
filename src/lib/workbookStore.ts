/**
 * The ONLY place workbook answers are read or written.
 *
 * Storage is browser localStorage today. Whether participant answers may be
 * kept on a server has not been approved, so swapping this for a database
 * later must be a change to this file alone — nothing else touches storage.
 */
import { useCallback, useEffect, useState } from "react";
import { INPUT_FIELD_IDS, SECTION_FIELDS, type SectionId } from "@/data/curriculum";

const KEY = "workbookProgress";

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

let storageOk = true;
/** False once a read or write has thrown (private mode, locked-down browser). */
export function isStorageAvailable() {
  return storageOk;
}

/** In-memory fallback so the workbook keeps working for the session. */
let memory: WorkbookProgress | null = null;

export function get(): WorkbookProgress {
  if (memory) return memory;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<WorkbookProgress>) : {};
    memory = { ...EMPTY, ...parsed, isv: { ...EMPTY.isv, ...parsed.isv }, sort: { ...EMPTY.sort, ...parsed.sort } };
  } catch {
    storageOk = false;
    memory = { ...EMPTY };
  }
  return memory;
}

export function set(patch: Partial<WorkbookProgress>): WorkbookProgress {
  const next = { ...get(), ...patch, updatedAt: new Date().toISOString() };
  memory = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    storageOk = false;
  }
  return next;
}

export function clear(): WorkbookProgress {
  memory = { ...EMPTY };
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    storageOk = false;
  }
  return memory;
}

/** Plain object for download / handoff to a future backend. */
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
  const [ok, setOk] = useState(true);

  useEffect(() => {
    setData(get());
    setOk(isStorageAvailable());
    setReady(true);
  }, []);

  const update = useCallback((patch: Partial<WorkbookProgress>) => {
    const next = set(patch);
    setData({ ...next });
    setOk(isStorageAvailable());
  }, []);

  const setText = useCallback(
    (id: string, value: string) => {
      const next = set({ text: { ...get().text, [id]: value } });
      setData({ ...next });
      setOk(isStorageAvailable());
    },
    [],
  );

  const reset = useCallback(() => {
    setData({ ...clear() });
  }, []);

  return { data, ready, storageOk: ok, update, setText, reset };
}

/** Single shared value: p.13 coach questions, reused by the coach prep sheet. */
export function getCoachQuestions() {
  return get().text["p13_coach_questions"] || "";
}
export function setCoachQuestions(v: string) {
  set({ text: { ...get().text, p13_coach_questions: v } });
}
