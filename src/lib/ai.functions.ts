import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { CONCORDANCE_SYSTEM_PROMPT, createLovableAiGatewayProvider } from "./ai-gateway.server";
import { sanitizeParsedResume } from "./resume-sanitize";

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
            text: `You are a strict document data extractor. Extract ONLY information that literally appears in the supplied resume document.

Hard rules:
- NEVER invent, guess, infer, or use example/placeholder data (no "John Doe", no sample emails, no made-up employers, dates, schools, or skills).
- If a field is not present in the document, return an empty string "" (or an empty array []) for it.
- Copy values verbatim from the document; do not rewrite or embellish.
- If the document is unreadable or is not a resume, return every field empty.

Return ONLY a JSON object with this exact shape (no markdown, no commentary):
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
    if (!data.fileBase64 && !(data.text || "").trim()) {
      return { resume: null, raw: "empty document" };
    }
    const { text } = await generateText({
      model: gateway()(MODEL),
      temperature: 0,
      messages,
    });
    const jsonStr = text.replace(/```json|```/g, "").trim();
    try {
      return { resume: sanitizeParsedResume(JSON.parse(jsonStr)) };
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

// ===== ATS Check =====
export const atsCheck = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      resumeText: z.string().min(1),
      jobDescription: z.string().optional(),
      targetRole: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `You are an applicant tracking system (ATS) auditor. Score this resume the way real parsing software would.

Target role: ${data.targetRole || "(not specified)"}
${data.jobDescription ? `Job description to match against:\n${data.jobDescription}` : "No job description supplied — score against general ATS best practice for the target role."}

Resume:
${data.resumeText}

Return markdown with EXACTLY these sections:

## ATS Score
A single number out of 100 on its own line, formatted as **NN/100**, then one sentence explaining it.

## Sub-Scores
- Keyword match: NN/100 — reason
- Formatting & parseability: NN/100 — reason
- Measurable results: NN/100 — reason
- Section completeness: NN/100 — reason

## Missing Keywords
A bulleted list of specific keywords/phrases the resume should contain. For each, say in parentheses exactly where to add it (which section or bullet).

## Keywords You Already Have
Bulleted list.

## Formatting Problems
Bulleted list of anything that would break a parser (tables, columns, graphics, unusual headings, dates format, contact block). If clean, say so.

## Three Rewrites That Raise the Score
Three existing bullets rewritten using APR (Action + Project + Result), each shown as "Before:" and "After:".

Be concrete. Never invent experience the candidate does not have.`;
    return { report: await runPrompt(prompt) };
  });

// ===== Mock Interview =====
const PERSONAS: Record<string, string> = {
  "Warm HR Generalist":
    "You are Denise, an HR generalist. Warm, encouraging, conversational. You put nervous candidates at ease, use their words back to them, and ask gentle follow-ups.",
  "Busy Hiring Manager":
    "You are Ray, a busy operations hiring manager. Direct and brisk but fair. You want specifics and you push back politely when an answer is vague.",
  "Skeptical Supervisor":
    "You are Tanya, a shift supervisor who has been burned by unreliable hires. Professional, never hostile, but you probe reliability, attendance and follow-through.",
  "Friendly Panel Lead":
    "You are Marcus, leading a small panel. Relaxed and personable. You reference earlier answers and build a real conversation.",
};

export const interviewTurn = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      jobTitle: z.string(),
      industry: z.string().optional(),
      experienceLevel: z.string().optional(),
      style: z.string().default("behavioral"),
      persona: z.string().default("Warm HR Generalist"),
      history: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const personaBrief = PERSONAS[data.persona] ?? PERSONAS["Warm HR Generalist"]!;
    const transcript = data.history.length
      ? data.history.map((t, i) => `Interviewer: ${t.q}\nCandidate: ${t.a}${i === data.history.length - 1 ? "  <-- most recent" : ""}`).join("\n\n")
      : "(the interview has not started yet)";

    const prompt = `${personaBrief}

You are interviewing someone for: ${data.jobTitle} (${data.industry || "general industry"}, ${data.experienceLevel || "any"} level). Interview style: ${data.style}.

Conversation so far:
${transcript}

Say the NEXT thing you would actually say out loud. Rules:
- Speak as one human, in first person. No stage directions, no labels, no markdown.
- Ask exactly ONE question.
- If the interview has not started, open with a short greeting and your first question.
- If the candidate's most recent answer was vague, incomplete, or opened an interesting door, ask a natural FOLLOW-UP about that specific thing instead of moving on. Reference what they actually said.
- If their answer was complete, briefly acknowledge it in one short sentence, then move to a new question.
- Keep the whole reply under 45 words.`;

    const text = await runPrompt(prompt, personaBrief);
    return { message: text.trim() };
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
      prep: z.any().optional(),
      options: z.any().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Build a personalized Career Action Plan in markdown.

User goal: ${data.goal}
${data.resume ? `Resume snapshot: ${JSON.stringify(data.resume).slice(0, 2000)}` : ""}
${data.assessment ? `Assessment notes: ${data.assessment.slice(0, 2000)}` : ""}
${data.prep ? `Coach-conversation prep sheet from career exploration: ${JSON.stringify(data.prep).slice(0, 2000)}` : ""}
${data.options ? `Researched programs and employers to build the steps around — use these exact names, costs and timelines where given, and do not invent others:\n${JSON.stringify(data.options).slice(0, 4000)}` : ""}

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

// ===== Career Exploration → Coach Conversation Prep =====
/**
 * Generates only the questions section. Every other section of the prep sheet is
 * the participant's own words and is never rewritten by the model.
 */
export const generateCoachQuestions = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      career: z.string().min(1),
      why: z.string().optional(),
      have: z.string().optional(),
      gaps: z.string().optional(),
      assessment: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `A participant just finished career exploration and is about to sit down for a weekly one-on-one with their Concordance career coach. They will open with something like "this came up in career exploration — what do I need to do to reach this goal?"

Write the questions THEY should ask their coach.

The career they are exploring: ${data.career}
Why this one (their words): ${data.why || "(not stated)"}
What they already have: ${data.have || "(not stated)"}
What they don't have yet: ${data.gaps || "(not stated)"}
${data.assessment ? `Assessment report excerpt:\n${data.assessment.slice(0, 4000)}` : ""}

Rules:
- Exactly 4 questions (never fewer than 3, never more than 5).
- Written in first person, the way this participant would actually say it out loud. Plain language, 8th-grade reading level.
- Specific to THIS person and THIS role — never generic ("what should I do next?" is banned).
- Each question should be answerable by a staff member in a 30-minute meeting: training, cost, timeline, licensing, local employers, next concrete step.
- No preamble, no numbering, no markdown. Return ONLY a JSON array of strings.`;
    const text = await runPrompt(prompt);
    try {
      const arr = JSON.parse(text.replace(/```json|```/g, "").trim());
      if (Array.isArray(arr)) return { questions: arr.filter((q) => typeof q === "string").slice(0, 5) };
    } catch { /* fall through */ }
    const lines = text
      .split("\n")
      .map((l) => l.replace(/^[-*\d.\s"]+/, "").replace(/"$/, "").trim())
      .filter((l) => l.endsWith("?"));
    return { questions: lines.slice(0, 5) };
  });

// ===== Action Plan: deep research pass =====
/**
 * Research is a separate, slower call from the plan itself so the page can fail
 * gracefully: if this throws, the structured plan still renders.
 *
 * NOTE: this project's AI provider exposes Google Gemini models only — no
 * Anthropic/Claude model and no server-side web search tool is available here.
 * Everything returned below is model knowledge, not live web results, so every
 * item is treated as unverified unless it matches a known Concordance partner.
 */
const RESEARCH_MODEL = "google/gemini-2.5-pro";

export const researchOptions = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      goal: z.string().min(1),
      career: z.string().optional(),
      location: z.string().optional(),
      resume: z.any().optional(),
      assessment: z.string().optional(),
      prep: z.any().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Research concrete, real-world next steps for this person.

Their goal: ${data.goal}
Career they are exploring: ${data.career || "(not stated)"}
Location: ${data.location || "(not stated — assume St. Louis, Missouri and Richmond, Virginia, the two Concordance regions)"}
${data.assessment ? `Assessment excerpt:\n${data.assessment.slice(0, 3000)}\n` : ""}
${data.prep ? `Coach-conversation prep sheet:\n${JSON.stringify(data.prep).slice(0, 2000)}\n` : ""}
${data.resume ? `Resume data:\n${JSON.stringify(data.resume).slice(0, 3000)}` : ""}

Return ONLY a JSON array (no markdown fence, no commentary) of 6-10 objects, each:
{
  "name": "exact organization or employer name",
  "kind": "employer" | "training" | "certification" | "apprenticeship" | "support",
  "detail": "one sentence on what it is and why it fits this person",
  "address": "street address or city, or \\"\\" if you do not know it",
  "cost": "actual cost or \\"free\\" or \\"\\" if unknown",
  "timeline": "how long it takes, or \\"\\"",
  "url": "official website or \\"\\"",
  "confidence": "high" | "medium" | "low"
}

Hard rules:
- Prefer real, named, checkable organizations in the participant's region.
- NEVER invent an address, cost, phone number or URL. If you are not sure, use "" and set confidence to "low".
- Set confidence "low" for anything you cannot state with certainty — the app labels those as unverified for staff to check.`;
    const { text } = await generateText({
      model: gateway()(RESEARCH_MODEL),
      system: CONCORDANCE_SYSTEM_PROMPT,
      temperature: 0.2,
      prompt,
    });
    const cleaned = text.replace(/```json|```/g, "").trim();
    const slice = cleaned.slice(cleaned.indexOf("["), cleaned.lastIndexOf("]") + 1);
    for (const candidate of [cleaned, slice]) {
      try {
        const arr = JSON.parse(candidate);
        if (Array.isArray(arr)) return { options: arr };
      } catch { /* try next */ }
    }
    return { options: [] };
  });

export const explainPlanNarrative = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ goal: z.string(), plan: z.string(), options: z.any().optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    const prompt = `Here is a participant's 30/60/90-day action plan toward this goal: ${data.goal}

Plan:
${data.plan.slice(0, 6000)}

${data.options ? `Researched options considered:\n${JSON.stringify(data.options).slice(0, 3000)}` : ""}

Write 150-220 words, plain language, second person ("you"), explaining WHY these steps, in THIS order, for THIS person. Name the sequencing logic (what unlocks what, what pays while they train, what has a waitlist). No headings, no bullets, no restating the plan. Warm and direct.`;
    return { narrative: await runPrompt(prompt) };
  });
