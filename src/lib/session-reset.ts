import { clear as clearWorkbook } from "@/lib/workbookStore";
import { clearResumeStore } from "@/lib/resume-store";
import { clearPrepStore } from "@/lib/prep-store";
import { clearCurriculumNotes } from "@/lib/curriculum-store";

/**
 * Wipes everything this session holds, then reloads so no component is left
 * holding a copy in React state. Used by "Clear my work and start over".
 */
export function clearEverything() {
  clearCurriculumNotes();
  clearWorkbook();
  clearResumeStore();
  clearPrepStore();
  if (typeof window !== "undefined") window.location.href = "/";
}
