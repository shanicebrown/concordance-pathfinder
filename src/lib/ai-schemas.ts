/**
 * The JSON shapes every AI surface must return. Client-safe: used both to
 * validate on the server and to type what the pages render.
 */
import { z } from "zod";

export const careerMatchSchema = z.object({
  topFields: z
    .array(
      z.object({
        field: z.string(),
        whyItFits: z.string(),
        suggestedStartingRole: z.string(),
        certificationsFromCurriculum: z.array(z.string()).default([]),
        typicalTrainingDuration: z.string(),
        raisedDespiteZeroScore: z.string().optional(),
      }),
    )
    .min(1),
  thingsToConsider: z.array(z.string()).default([]),
});
export type CareerMatch = z.infer<typeof careerMatchSchema>;

export const resumeDraftSchema = z.object({
  summary: z.string(),
  coreSkills: z.array(z.string()).default([]),
  experience: z
    .array(
      z.object({
        title: z.string(),
        employer: z.string().default(""),
        dates: z.string().default(""),
        bullets: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  education: z.array(z.object({ school: z.string(), credential: z.string().default(""), dates: z.string().default("") })).default([]),
  certifications: z.array(z.string()).default([]),
  suggestedEdits: z
    .array(z.object({ id: z.string(), section: z.string(), change: z.string(), why: z.string() }))
    .default([]),
  gaps: z.array(z.object({ missing: z.string(), whatToAdd: z.string() })).default([]),
});
export type ResumeDraft = z.infer<typeof resumeDraftSchema>;

export const coverLetterSchema = z.object({
  letter: z.string().min(40),
  personalizeBeforeSending: z.array(z.string()).default([]),
  gaps: z.array(z.string()).default([]),
});
export type CoverLetterDraft = z.infer<typeof coverLetterSchema>;

export const interviewTurnSchema = z.object({
  reaction: z.string().default(""),
  question: z.string().min(3),
  isFollowUp: z.boolean().default(false),
  shouldClose: z.boolean().default(false),
});
export type InterviewTurn = z.infer<typeof interviewTurnSchema>;

export const careerPlanSchema = z.object({
  careerField: z.string(),
  rightNowJob: z.object({
    role: z.string(),
    trainingDuration: z.string(),
    certificationsFromCurriculum: z.array(z.string()).default([]),
    whyThisFirst: z.string(),
  }),
  longerTermGoal: z.object({
    role: z.string(),
    trainingDuration: z.string(),
    certificationsFromCurriculum: z.array(z.string()).default([]),
    whyThisNext: z.string(),
  }),
  whatIHave: z.array(z.string()).default([]),
  suggestedGaps: z.array(z.object({ item: z.string(), why: z.string() })).default([]),
  firstSteps: z.array(z.string()).default([]),
  askYourCoach: z.array(z.string()).default([]),
});
export type CareerPlan = z.infer<typeof careerPlanSchema>;
