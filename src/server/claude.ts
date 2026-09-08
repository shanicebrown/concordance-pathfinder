/**
 * The ONE place the platform talks to a model.
 *
 * Nothing in the browser ever calls a model directly: every AI surface goes
 * through `askClaude`, which grounds the prompt in the Concordance curriculum,
 * forces a JSON shape, validates it, caps spend and logs token usage.
 *
 * Provider order:
 *   1. Anthropic Claude, when ANTHROPIC_API_KEY is configured (the intended path).
 *   2. The Lovable AI gateway, so the platform still works before that key exists.
 */
import { z } from "zod";
import { CAREER_FIELDS, type CareerField } from "@/data/curriculum";

/** The only career fields any answer may name. */
export const ALLOWED_FIELDS = [
  "Transport",
  "Skilled Hands",
  "Culinary",
  "Beauty",
  "Animal Care",
  "Green Climate",
  "Health & Social",
  "Technology",
  "Digital & Communications",
] as const;

export type AllowedField = (typeof ALLOWED_FIELDS)[number];

export function allowedCurriculumFields(): CareerField[] {
  return CAREER_FIELDS.filter((f) => (ALLOWED_FIELDS as readonly string[]).includes(f.name));
}

/** Every role, certification and training duration the model is allowed to cite. */
export function curriculumContext(): string {
  return allowedCurriculumFields()
    .map((f) => {
      const rows = f.rows
        .map(
          (r) =>
            `    - Role: ${r.role} | Education: ${r.education.join("; ")} | Training/certifications: ${r.training.join("; ")} | Typical training duration: ${r.duration}`,
        )
        .join("\n");
      return `- FIELD: ${f.name}\n  Description: ${f.blurb}\n  Job titles: ${f.jobs.join(", ")}\n  Roles and training:\n${rows}`;
    })
    .join("\n\n");
}

export const GROUNDING_RULES = `GROUNDING RULES — these override everything else:
- The ONLY career fields that exist are: ${ALLOWED_FIELDS.join(" · ")}. Never name any other field.
- Never invent a job title, certification, training program or training duration. Every one you name must appear verbatim in the CONCORDANCE CURRICULUM block below.
- Never state a salary, wage or pay range. There is no verified wage data. If asked, say pay varies and to ask the career coach.
- Never invent anything about the participant: no employers, dates, credentials, skills or history they did not enter. If something is missing, say it is missing.
- Work done while incarcerated is legitimate work experience. Present it as real experience, never apologetically.
- Unpaid, volunteer and informal work counts as experience too.
- If you do not know something, say so plainly.
- Plain, warm, everyday language at about an 8th-grade reading level. Never moralize.

CONCORDANCE CURRICULUM (the complete list of allowed fields, roles, certifications and durations):
${curriculumContext()}`;

// ---------------------------------------------------------------- cost control

const SESSION_CAP = Number(process.env["AI_SESSION_CAP"] ?? 40);
const DAILY_CAP = Number(process.env["AI_DAILY_CAP"] ?? 150);

type Counter = { n: number; day: string };
const sessionCounts = new Map<string, Counter>();
const dailyCounts = new Map<string, Counter>();

function today() {
  return new Date().toISOString().slice(0, 10);
}

function bump(map: Map<string, Counter>, key: string, cap: number, label: string) {
  const day = today();
  const cur = map.get(key);
  const next = cur && cur.day === day ? { n: cur.n + 1, day } : { n: 1, day };
  if (next.n > cap) {
    throw new AiError(
      "cap",
      `You've reached the ${label} limit for AI help (${cap} requests). Your work is still saved and every download still works — check back later or ask your career coach.`,
    );
  }
  map.set(key, next);
  return next.n;
}

export class AiError extends Error {
  constructor(
    public code: "cap" | "timeout" | "unreachable" | "invalid" | "config",
    message: string,
  ) {
    super(message);
  }
}

// ---------------------------------------------------------------- transport

const TIMEOUT_MS = 90_000;

type Usage = { input: number; output: number };

async function callAnthropic(
  key: string,
  system: string,
  user: string,
  maxTokens: number,
  signal: AbortSignal,
): Promise<{ text: string; usage: Usage; model: string }> {
  const model = process.env["ANTHROPIC_MODEL"] ?? "claude-sonnet-4-5";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature: 0,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!res.ok) throw new AiError("unreachable", `Claude responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as {
    content: { type: string; text?: string }[];
    usage?: { input_tokens?: number; output_tokens?: number };
  };
  const text = (json.content || []).map((c) => c.text ?? "").join("");
  return {
    text,
    model,
    usage: { input: json.usage?.input_tokens ?? 0, output: json.usage?.output_tokens ?? 0 },
  };
}

async function callGateway(
  key: string,
  system: string,
  user: string,
  maxTokens: number,
  signal: AbortSignal,
): Promise<{ text: string; usage: Usage; model: string }> {
  const model = "google/gemini-3-flash-preview";
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    signal,
    headers: { "content-type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature: 0,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) throw new AiError("unreachable", `AI gateway responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as {
    choices: { message: { content: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  return {
    text: json.choices?.[0]?.message?.content ?? "",
    model,
    usage: { input: json.usage?.prompt_tokens ?? 0, output: json.usage?.completion_tokens ?? 0 },
  };
}

function extractJson(text: string): unknown {
  const cleaned = text.replace(/```json/gi, "```").split("```").filter(Boolean);
  const candidates = [text, ...cleaned];
  for (const c of candidates) {
    const start = c.indexOf("{");
    const end = c.lastIndexOf("}");
    if (start === -1 || end <= start) continue;
    try {
      return JSON.parse(c.slice(start, end + 1));
    } catch {
      /* try the next candidate */
    }
  }
  throw new AiError("invalid", "The AI reply wasn't in the expected format.");
}

// ---------------------------------------------------------------- public API

export type AskArgs<T> = {
  /** Which surface is calling — appears in the cost log. */
  purpose: string;
  /** Per-browser-session id, used for the session cap. */
  sessionId: string;
  /** Stable per-person key when known, otherwise the session id. */
  userKey?: string;
  system: string;
  user: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
};

/**
 * Grounded, validated, capped, logged model call. Always returns data matching
 * `schema` or throws an `AiError` the surface can turn into a retry message.
 */
export async function askClaude<T>({
  purpose,
  sessionId,
  userKey,
  system,
  user,
  schema,
  maxTokens = 2400,
}: AskArgs<T>): Promise<T> {
  const sessionN = bump(sessionCounts, sessionId, SESSION_CAP, "session");
  const dailyN = bump(dailyCounts, userKey || sessionId, DAILY_CAP, "daily");

  const anthropicKey = process.env["ANTHROPIC_API_KEY"];
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!anthropicKey && !lovableKey) throw new AiError("config", "AI isn't configured on this site yet.");

  const fullSystem = `${system}\n\n${GROUNDING_RULES}\n\nReturn ONLY a single JSON object. No markdown fence, no commentary before or after.`;

  const started = Date.now();
  let last: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const out = anthropicKey
        ? await callAnthropic(anthropicKey, fullSystem, user, maxTokens, controller.signal)
        : await callGateway(lovableKey!, fullSystem, user, maxTokens, controller.signal);

      // Cost has to be visible from day one — one line per call.
      console.log(
        JSON.stringify({
          tag: "ai_call",
          purpose,
          provider: anthropicKey ? "anthropic" : "lovable-gateway",
          model: out.model,
          inputTokens: out.usage.input,
          outputTokens: out.usage.output,
          ms: Date.now() - started,
          sessionRequest: sessionN,
          dailyRequest: dailyN,
          sessionId,
        }),
      );

      const parsed = schema.safeParse(extractJson(out.text));
      if (parsed.success) return parsed.data;
      last = parsed.error;
    } catch (err) {
      if (err instanceof AiError && err.code === "cap") throw err;
      if ((err as Error)?.name === "AbortError") {
        last = new AiError("timeout", "The AI took too long to answer.");
      } else {
        last = err;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  if (last instanceof AiError) throw last;
  throw new AiError("invalid", "The AI answer didn't come back in a usable shape. Please try again.");
}

/** Turns any thrown error into a message that is safe to show a participant. */
export function friendlyAiError(err: unknown): string {
  if (err instanceof AiError) {
    if (err.code === "cap") return err.message;
    if (err.code === "timeout") return "That took too long to come back. Your work is saved — try again.";
    if (err.code === "config") return "AI help isn't switched on for this site yet. Everything else still works.";
    return "The AI couldn't finish that one. Your work is saved — try again, and if it keeps happening tell your career coach.";
  }
  return "Something went wrong on our side. Your work is saved — try again.";
}
