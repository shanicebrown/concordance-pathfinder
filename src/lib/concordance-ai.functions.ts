/**
 * The five AI surfaces. Every one of them goes through src/server/claude.ts,
 * which does the grounding, JSON validation, caps and token logging.
 *
 * The claude module is imported inside each handler on purpose — server-only
 * code must not reach the browser bundle.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  careerMatchSchema,
  careerPlanSchema,
  coverLetterSchema,
  interviewTurnSchema,
  resumeDraftSchema,
} from "./ai-schemas";

const base = z.object({ sessionId: z.string().min(1).default("anonymous") });

async function ai() {
  return await import("@/server/claude");
}

/** Anything thrown gets flattened into a message the page can show with a retry. */
async function guard<T>(fn: () => Promise<T>): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const { friendlyAiError } = await ai();
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    console.error("ai_surface_error", err);
    return { ok: false, error: friendlyAiError(err) };
  }
}

// ------------------------------------------------- SURFACE 1: career matching

export const matchCareers = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    base
      .extend({
        tally: z.record(z.string(), z.union([z.number(), z.string()])).default({}),
        interests: z.array(z.string()).default([]),
        strengths: z.array(z.string()).default([]),
        values: z.array(z.string()).default([]),
        education: z.string().default(""),
        workExperience: z.array(z.string()).default([]),
        notes: z.string().default(""),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    guard(async () => {
      const { askClaude } = await ai();
      return askClaude({
        purpose: "career-match",
        sessionId: data.sessionId,
        schema: careerMatchSchema,
        system:
          "You match a Concordance participant to career fields from the Concordance curriculum, and nothing else.",
        user: `Here is everything the participant entered.

Assessment tally by field (higher = stronger interest; 0 means they did not pick it):
${JSON.stringify(data.tally, null, 2)}

Interests: ${data.interests.join(", ") || "(none entered)"}
Strengths: ${data.strengths.join(", ") || "(none entered)"}
Values: ${data.values.join(", ") || "(none entered)"}
Education: ${data.education || "(none entered)"}
Work experience (including unpaid, informal and work done while incarcerated):
${data.workExperience.map((w) => `- ${w}`).join("\n") || "- (none entered)"}
Other notes: ${data.notes || "(none)"}

Return JSON exactly:
{
  "topFields": [
    { "field": "one of the nine fields",
      "whyItFits": "2-3 sentences that QUOTE OR NAME something the participant actually entered above",
      "suggestedStartingRole": "a role listed under that field in the curriculum",
      "certificationsFromCurriculum": ["training items copied verbatim from that role's row"],
      "typicalTrainingDuration": "the duration copied verbatim from that role's row",
      "raisedDespiteZeroScore": "only include this key if the field scored 0 in the tally; explain in one sentence why you are raising it anyway" }
  ],
  "thingsToConsider": ["short practical notes: transportation, licence, timing, what to ask the coach"]
}

Give 3 fields. whyItFits must be specific to this person — if it could be said about anyone, rewrite it.`,
      });
    }),
  );

// ------------------------------------------------- SURFACE 2: resume

export const buildResume = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    base
      .extend({
        resume: z.any(),
        format: z.enum(["auto", "chronological", "functional", "hybrid"]).default("auto"),
        targetRole: z.string().default(""),
        jobDescription: z.string().default(""),
        acceptedEdits: z.array(z.string()).default([]),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    guard(async () => {
      const { askClaude } = await ai();
      return askClaude({
        purpose: "resume",
        sessionId: data.sessionId,
        maxTokens: 3000,
        schema: resumeDraftSchema,
        system:
          "You turn a Concordance participant's own entries into resume sections. You never add facts they did not enter.",
        user: `Everything the participant entered (this is the ONLY source of facts):
${JSON.stringify(data.resume, null, 2)}

Preferred format: ${data.format}
Target role: ${data.targetRole || "(not given)"}
Job description they pasted: ${data.jobDescription || "(none)"}
Edits the participant already accepted (apply these, and do not suggest them again):
${data.acceptedEdits.map((e) => `- ${e}`).join("\n") || "- (none yet)"}

Rules for this task:
- Rewrite only what is there, using APR (Action + Project + Result). If there is no result, do not invent a number.
- Unpaid work, informal work and work done while incarcerated are real experience — write them as ordinary jobs, using the participant's own words for what they did.
- Anything missing (dates, employer, credential) goes in "gaps", never guessed.
- "suggestedEdits" are changes the participant can accept or reject one at a time. Give each a short unique "id".

Return JSON exactly:
{ "summary": "", "coreSkills": [], "experience": [{"title":"","employer":"","dates":"","bullets":[]}],
  "education": [{"school":"","credential":"","dates":""}], "certifications": [],
  "suggestedEdits": [{"id":"e1","section":"","change":"","why":""}],
  "gaps": [{"missing":"","whatToAdd":""}] }`,
      });
    }),
  );

// ------------------------------------------------- SURFACE 3: cover letter

export const buildCoverLetter = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    base
      .extend({
        resume: z.any(),
        jobDescription: z.string().default(""),
        jobTitle: z.string().default(""),
        employer: z.string().default(""),
        interests: z.array(z.string()).default([]),
        strengths: z.array(z.string()).default([]),
        values: z.array(z.string()).default([]),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    guard(async () => {
      const { askClaude } = await ai();
      return askClaude({
        purpose: "cover-letter",
        sessionId: data.sessionId,
        maxTokens: 2200,
        schema: coverLetterSchema,
        system: "You draft a cover letter using only what the participant has already written about themselves.",
        user: `Their finished resume:
${JSON.stringify(data.resume, null, 2)}

Job title: ${data.jobTitle || "(not given)"}
Employer: ${data.employer || "(not given)"}
Job description: ${data.jobDescription || "(none pasted)"}

Their own words from the workbook — use these for voice and motivation:
Interests: ${data.interests.join(", ") || "(none)"}
Strengths: ${data.strengths.join(", ") || "(none)"}
Values: ${data.values.join(", ") || "(none)"}

Rules: invent nothing. No wage talk. Four short paragraphs. Do not mention a record or conviction.

Return JSON exactly:
{ "letter": "the full draft as plain text with line breaks",
  "personalizeBeforeSending": ["short list of what they should swap in or check"],
  "gaps": ["anything the letter had to leave out because they haven't entered it"] }`,
      });
    }),
  );

// ------------------------------------------------- SURFACE 4: mock interview

export const interviewQuestion = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    base
      .extend({
        role: z.string().min(1),
        careerField: z.string().default(""),
        jobDescription: z.string().default(""),
        allowBackgroundQuestions: z.boolean().default(false),
        history: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    guard(async () => {
      const { askClaude, allowedCurriculumFields } = await ai();
      const field = allowedCurriculumFields().find((f) => f.name === data.careerField);
      const transcript = data.history.length
        ? data.history.map((t, i) => `Q${i + 1}: ${t.q}\nTheir answer: ${t.a}`).join("\n\n")
        : "(the interview has not started)";
      return askClaude({
        purpose: "interview-turn",
        sessionId: data.sessionId,
        maxTokens: 700,
        schema: interviewTurnSchema,
        system:
          "You are the Concordance Interviewer: a warm, real hiring manager for this exact role. You do not introduce yourself by name.",
        user: `Role being interviewed for: ${data.role}
Career field: ${data.careerField || "(not given)"}
${field ? `What this field is about (from the curriculum): ${field.blurb}\nRoles in this field: ${field.jobs.join(", ")}` : ""}
Job description: ${data.jobDescription || "(none pasted)"}

Interview so far:
${transcript}

Rules:
- ONE question only, and it must be specific to this role and field — the day-to-day work, the tools, the safety, the pace, the customers. No generic "tell me about a time you worked on a team".
- React to their last answer in one short sentence first ("reaction"). Empty string if the interview hasn't started.
- If their last answer was thin or opened a door, set "isFollowUp": true and dig into that specific thing.
- ${data.allowBackgroundQuestions
          ? "The participant HAS turned on background-question practice. You may ask about their record ONCE, plainly, in the whole interview, and only if it hasn't been asked yet. Never coach an answer."
          : "NEVER ask about criminal history, convictions, background checks or incarceration."}
- Set "shouldClose": true once about 6 questions have been asked.

Return JSON exactly: { "reaction": "", "question": "", "isFollowUp": false, "shouldClose": false }`,
      });
    }),
  );

// ------------------------------------------------- SURFACE 5: action plan

export const buildCareerPlan = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    base
      .extend({
        assessment: z.any().optional(),
        workbook: z.any().optional(),
        goal: z.string().default(""),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    guard(async () => {
      const { askClaude } = await ai();
      return askClaude({
        purpose: "career-plan",
        sessionId: data.sessionId,
        maxTokens: 2400,
        schema: careerPlanSchema,
        system: "You fill in the participant's 'My Career Plan' pages using only their own answers and the curriculum.",
        user: `Their career-match results: ${JSON.stringify(data.assessment ?? null).slice(0, 4000)}

All of their workbook answers: ${JSON.stringify(data.workbook ?? null).slice(0, 6000)}

Their stated goal: ${data.goal || "(not stated)"}

Rules for this task:
- Pick ONE career field from the nine. Choose a "right now" job and a longer-term goal in that field, ordered by training duration from the curriculum — the shorter training comes first.
- "whatIHave" lists what they already have, drawn from their own entries.
- "suggestedGaps" is the difference between what the role needs (curriculum row) and what they have. Word every one as a suggestion for them to confirm — start each "why" with something like "Looks like" or "You may need to confirm".
- Never state a wage, salary or pay figure.

Return JSON exactly:
{ "careerField": "", 
  "rightNowJob": {"role":"","trainingDuration":"","certificationsFromCurriculum":[],"whyThisFirst":""},
  "longerTermGoal": {"role":"","trainingDuration":"","certificationsFromCurriculum":[],"whyThisNext":""},
  "whatIHave": [], "suggestedGaps": [{"item":"","why":""}],
  "firstSteps": [], "askYourCoach": [] }`,
      });
    }),
  );
