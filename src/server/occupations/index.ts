import { curriculumProvider } from "./curriculum-provider";
import { careerOneStopProvider } from "./careeronestop";
import type { OccupationProvider } from "./types";

/**
 * THE one-file swap. When CareerOneStop credentials arrive, this picks it up
 * automatically and wages render in the app instead of linking out.
 */
export const activeProvider: OccupationProvider = careerOneStopProvider.isConfigured()
  ? careerOneStopProvider
  : curriculumProvider;

export type { Occupation, FieldSummary, Wage } from "./types";
