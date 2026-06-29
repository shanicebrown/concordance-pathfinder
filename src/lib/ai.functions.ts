import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { CONCORDANCE_SYSTEM_PROMPT, createLovableAiGatewayProvider } from "./ai-gateway.server";

const MODEL = "google/gemini-3-flash-preview";

function gateway() {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  return createLovableAiGatewayProvider(key);
}

async function runPrompt(prompt: string, system = CONCORDANCE_SYSTEM_PROMPT) {
  const { text } = await generateText({
    model: gateway()(MODEL),
    system,
    prompt,
  });
  return text;
}

// ===== Career Assessment =====
export const generateAssessment = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ answers: z.record(z.string(), z.any()) }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `A user completed a career assessment. Here are their answers as JSON:

${JSON.stringify(data.answers, null, 2)}

Generate a comprehensive Career Assessment Report in markdown with these sections:

# Career Assessment Report

## Your Strengths & Interests
(brief summary based on answers)

## Top Current Career Matches
(5 specific job titles they could pursue NOW with their current background — for each: 1 sentence why it fits, typical pay range, entry requirements)

## Top Future Career Matches
(5 career goals to grow toward in 1–3 years — for each: why it fits, pay range, what's needed to get there)

## Recommended Certifications
(5 specific, attainable certifications with provider names)

## Recommended Apprenticeships
(3–5 specific apprenticeship programs / trades)

## Recommended Training Programs
(workforce development & short training options)

## Recommended Career Pathways
(2–3 multi-step career ladders showing entry → growth → leadership)

## Next Steps This Week
(5 concrete action items)

Be specific, encouraging, trauma-informed, and reentry-aware.`;
    return { report: await runPrompt(prompt) };
  });

// ===== Parse uploaded resume (PDF base64 or text) =====
export const parseResume = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      text: z.string().optional(),
      fileBase64: z.string().optional(),
      mimeType: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const messages: Parameters<typeof generateText>[0]["messages"] = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Extract resume information from the document and return ONLY a JSON object with this exact shape (no markdown, no commentary):
{
  "name": "",
  "email": "",
  "phone": "",
  "location": "",
  "summary": "",
  "workHistory": [{"title":"","employer":"","dates":"","bullets":[""]}],
  "education": [{"school":"","degree":"","dates":""}],
  "skills": [""],
  "certifications": [""]
}`,
          },
          ...(data.fileBase64
            ? [{
                type: "file" as const,
                data: data.fileBase64,
                mediaType: data.mimeType || "application/pdf",
              }]
            : [{ type: "text" as const, text: `Resume text:\n\n${data.text || ""}` }]),
        ],
      },
    ];
    const { text } = await generateText({
      model: gateway()(MODEL),
      messages,
    });
    const jsonStr = text.replace(/```json|```/g, "").trim();
    try {
      return { resume: JSON.parse(jsonStr) };
    } catch {
      return { resume: null, raw: text };
    }
  });

// ===== Generate / rewrite resume =====
export const generateResume = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      resume: z.any(),
      targetRole: z.string().optional(),
      format: z.enum(["chronological", "functional", "hybrid", "auto"]).default("auto"),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Rewrite this resume using the APR method (Action + Project + Result). Transform every bullet into a powerful, achievement-focused, ATS-friendly accomplishment statement. Optimize for ATS keywords for the target role if given.

Format choice: ${data.format === "auto" ? "Choose the best format (chronological / functional / hybrid) for this person and explain in one line at the top." : data.format}

Target role: ${data.targetRole || "general"}

Resume data:
${JSON.stringify(data.resume, null, 2)}

Output a clean, professional resume in markdown with sections: Name + contact at top, Professional Summary, Core Skills, Professional Experience (each role with 3–5 APR bullets), Education, Certifications, Additional (volunteer, training, etc. if relevant). Do not invent facts. Be reentry-aware: emphasize transferable skills and growth.`;
    return { resume: await runPrompt(prompt) };
  });

// ===== Cover Letter =====
export const generateCoverLetter = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      resume: z.any(),
      jobTitle: z.string(),
      employer: z.string(),
      jobDescription: z.string().optional(),
      style: z.enum(["professional", "ats", "entry-level", "reentry-friendly"]).default("professional"),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Write a ${data.style} cover letter for this person applying to:
Job: ${data.jobTitle}
Employer: ${data.employer}
Job description: ${data.jobDescription || "n/a"}

Their resume data:
${JSON.stringify(data.resume, null, 2)}

Requirements:
- ATS-friendly (clean formatting, real keywords from the job description)
- 3–4 short paragraphs
- Confident, professional, warm
- If reentry-friendly style: acknowledge growth without dwelling on past, focus on skills/reliability/character
- No clichés. Specific accomplishments from their resume.
- End with clear call to action

Output the cover letter in markdown, starting with header (name, contact, date, employer address block).`;
    return { letter: await runPrompt(prompt) };
  });

// ===== Job Match analysis =====
export const analyzeJob = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ resume: z.any(), jobDescription: z.string() }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Analyze this job posting against the candidate's resume.

Job posting:
${data.jobDescription}

Candidate resume:
${JSON.stringify(data.resume, null, 2)}

Return markdown with:

## Match Score
A number out of 100 with one sentence explanation.

## Top Keywords from Posting
(bulleted list of the actual hiring keywords/skills)

## Skills You Already Have
(bulleted, mapped to resume evidence)

## Gaps to Address
(bulleted with how to address each — training, framing, transferable skills)

## Resume Tailoring Suggestions
(specific bullet rewrites or sections to emphasize)

## Cover Letter Angles
(2–3 specific angles for this employer)

## Interview Prep Questions
(8 likely interview questions for this exact role)`;
    return { analysis: await runPrompt(prompt) };
  });

// ===== Mock Interview =====
export const interviewQuestion = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      jobTitle: z.string(),
      industry: z.string().optional(),
      experienceLevel: z.string().optional(),
      style: z.string().default("behavioral"),
      askedSoFar: z.array(z.string()).default([]),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `You are interviewing a candidate for: ${data.jobTitle} (${data.industry || "general"}, ${data.experienceLevel || "any"} level). Style: ${data.style}.

Already asked:
${data.askedSoFar.map((q, i) => `${i + 1}. ${q}`).join("\n") || "(none)"}

Ask ONE new realistic interview question appropriate for this style and role. Output ONLY the question text. No preamble.`;
    return { question: await runPrompt(prompt, "You are a professional hiring manager.") };
  });

export const interviewFeedback = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      question: z.string(),
      answer: z.string(),
      jobTitle: z.string(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Job: ${data.jobTitle}
Question: ${data.question}
Candidate answer: ${data.answer}

Provide coaching feedback in markdown:

## Quick Feedback
(2-3 sentences, warm but honest)

## Scores (1–10)
- Confidence: X — short reason
- Clarity: X — short reason
- Completeness: X — short reason
- Professionalism: X — short reason

## Stronger Answer Example
(2–4 sentences using STAR method)

## One Thing to Practice
(single, specific)`;
    return { feedback: await runPrompt(prompt) };
  });

export const interviewScorecard = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      jobTitle: z.string(),
      transcript: z.array(z.object({ q: z.string(), a: z.string() })),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Generate a final Interview Scorecard in markdown for a mock interview for ${data.jobTitle}.

Transcript:
${data.transcript.map((t, i) => `Q${i + 1}: ${t.q}\nA${i + 1}: ${t.a}`).join("\n\n")}

Include:
# Interview Scorecard
## Overall Score (out of 100)
## Strengths (bulleted)
## Improvement Areas (bulleted)
## Recommended Practice Plan (1 week, day by day)
## Encouragement (1 short paragraph)`;
    return { scorecard: await runPrompt(prompt) };
  });

// ===== Action Plan =====
export const generateActionPlan = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      goal: z.string(),
      resume: z.any().optional(),
      assessment: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Build a personalized Career Action Plan in markdown.

User goal: ${data.goal}
${data.resume ? `Resume snapshot: ${JSON.stringify(data.resume).slice(0, 2000)}` : ""}
${data.assessment ? `Assessment notes: ${data.assessment.slice(0, 2000)}` : ""}

Output:
# Career Action Plan

## 30-Day Plan
Career Goals / Job Search Activities / Resume Tasks / Training / Interview Prep / Application Targets — each as a checklist.

## 60-Day Plan
(same structure)

## 90-Day Plan
(same structure)

## Weekly Routine
(suggested weekly schedule)

Be concrete, realistic, and reentry-aware.`;
    return { plan: await runPrompt(prompt) };
  });

// ===== Prompt Builder / Enhancer =====
export const enhancePrompt = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      rawPrompt: z.string().min(1),
      role: z.string().optional(),
      context: z.string().optional(),
      goal: z.string().optional(),
      audience: z.string().optional(),
      format: z.string().optional(),
      tone: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `You are a world-class prompt engineer who teaches beginners.

The user wrote this rough request:
"""${data.rawPrompt}"""

Optional details they provided:
- Role for the AI to act as: ${data.role || "(not specified — choose the best expert role)"}
- Context / background: ${data.context || "(not specified)"}
- Goal / desired outcome: ${data.goal || "(not specified)"}
- Audience: ${data.audience || "(not specified)"}
- Output format: ${data.format || "(not specified)"}
- Tone: ${data.tone || "(not specified)"}

Return markdown with EXACTLY these three sections:

## Your Upgraded Prompt
A single ready-to-copy prompt inside a fenced code block that follows the R-C-T-F formula:
- Role: "Act as a [specific expert]..."
- Context: relevant background, constraints, location, situation
- Task: clear specific request
- Format: how the answer should be structured (bullets, table, steps, word count)
Fill blanks with sensible, reentry/career-aware defaults. Keep concise but complete.

## Why This Prompt Works
4–6 bullets explaining what was added and why each piece improves the result. Encouraging and teaching.

## Try These Variations
3 alternative prompts, each in its own short code block, showing how to tweak for different goals.`;
    return { result: await runPrompt(prompt) };
  });
