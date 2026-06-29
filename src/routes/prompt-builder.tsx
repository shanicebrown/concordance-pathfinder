import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Copy, Wand2, Check } from "lucide-react";
import { enhancePrompt } from "@/lib/ai.functions";
import { Markdown } from "@/components/Markdown";

export const Route = createFileRoute("/prompt-builder")({
  head: () => ({
    meta: [
      { title: "Prompt Builder — Learn to Prompt | Concordance" },
      { name: "description", content: "Beginner-friendly tool that teaches you how to write great AI prompts and turns your plain text into a powerful, ready-to-use prompt." },
    ],
  }),
  component: Page,
});

const EXAMPLES = [
  "Help me find a job",
  "Write me a resume",
  "I need a cover letter",
  "How do I explain my background in an interview?",
  "Find me an apprenticeship",
];

const TIPS = [
  { t: "Role", d: "Tell the AI WHO to be. 'Act as a career coach for people in reentry...'" },
  { t: "Context", d: "Share your situation: where you live, your background, what you've tried." },
  { t: "Task", d: "Be specific about what you want. 'Find 5 CDL training programs in St. Louis.'" },
  { t: "Format", d: "Say how you want the answer: bullets, a table, step-by-step, short, long." },
];

function Page() {
  const enhance = useServerFn(enhancePrompt);
  const [raw, setRaw] = useState("");
  const [role, setRole] = useState("");
  const [context, setContext] = useState("");
  const [goal, setGoal] = useState("");
  const [audience, setAudience] = useState("");
  const [format, setFormat] = useState("");
  const [tone, setTone] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function run() {
    if (!raw.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const r = await enhance({ data: { rawPrompt: raw, role, context, goal, audience, format, tone } });
      setResult(r.result);
    } catch (e) {
      setResult("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function copyAll() {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Wand2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Prompt Builder</h1>
          <p className="text-muted-foreground">Turn plain language into powerful AI prompts. Learn as you go.</p>
        </div>
      </div>

      {/* Teaching panel */}
      <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        {TIPS.map((t) => (
          <div key={t.t} className="bg-card border border-border rounded-xl p-4">
            <div className="text-xs uppercase tracking-wider text-primary font-semibold">{t.t}</div>
            <div className="text-sm mt-1 text-foreground/80">{t.d}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div>
            <label className="text-sm font-medium">What do you want to ask the AI?</label>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={3}
              placeholder="Example: help me find a job"
              className="mt-1 w-full rounded-md border border-input bg-background p-3 text-sm"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setRaw(ex)}
                  className="text-xs rounded-full border border-border bg-background px-3 py-1 hover:bg-accent"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <details className="rounded-md border border-border bg-background p-3">
            <summary className="text-sm font-medium cursor-pointer">Optional details (the more you give, the better the prompt)</summary>
            <div className="mt-3 grid sm:grid-cols-2 gap-3">
              <Field label="Role for the AI" v={role} set={setRole} placeholder="e.g., reentry career coach" />
              <Field label="Your context" v={context} set={setContext} placeholder="e.g., live in St. Louis, 2 yrs warehouse exp, felony 5 yrs ago" />
              <Field label="Your goal" v={goal} set={setGoal} placeholder="e.g., land a CDL job paying $25/hr" />
              <Field label="Audience" v={audience} set={setAudience} placeholder="e.g., me, a hiring manager, a parole officer" />
              <Field label="Output format" v={format} set={setFormat} placeholder="e.g., bullet list, 1-page resume, table" />
              <Field label="Tone" v={tone} set={setTone} placeholder="e.g., professional, encouraging, plain English" />
            </div>
          </details>

          <button
            onClick={run}
            disabled={loading || !raw.trim()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Building your prompt..." : "Build My Prompt"}
          </button>
        </div>

        {/* Result */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Your Upgraded Prompt</h2>
            {result && (
              <button onClick={copyAll} className="inline-flex items-center gap-1 text-xs rounded-md border border-border px-2.5 py-1 hover:bg-accent">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy all"}
              </button>
            )}
          </div>
          <div className="mt-3 min-h-[300px]">
            {!result && !loading && (
              <div className="text-sm text-muted-foreground">
                Type a request on the left and click <strong>Build My Prompt</strong>. We'll show you a polished version you can copy into any AI tool (ChatGPT, Gemini, Claude, this app's Career Coach).
              </div>
            )}
            {loading && <div className="text-sm text-muted-foreground animate-pulse">Crafting a great prompt for you...</div>}
            {result && <Markdown>{result}</Markdown>}
          </div>
        </div>
      </div>

      {/* What makes a great prompt */}
      <div className="mt-10 bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-semibold">What makes a great prompt?</h2>
        <div className="mt-4 grid md:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="font-semibold text-primary">The R-C-T-F Formula</h3>
            <ol className="mt-2 space-y-2 list-decimal list-inside text-foreground/80">
              <li><strong>Role</strong> — "Act as a [specific expert]"</li>
              <li><strong>Context</strong> — your situation, location, background</li>
              <li><strong>Task</strong> — exactly what you want</li>
              <li><strong>Format</strong> — how the answer should look</li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold text-primary">Before vs. After</h3>
            <div className="mt-2 space-y-3">
              <div className="rounded-md bg-background border border-border p-3">
                <div className="text-xs uppercase text-muted-foreground">Weak</div>
                <code className="text-xs">help me find a job</code>
              </div>
              <div className="rounded-md bg-primary/5 border border-primary/30 p-3">
                <div className="text-xs uppercase text-primary">Strong</div>
                <code className="text-xs block whitespace-pre-wrap">Act as a reentry career coach. I live in St. Louis, have 2 years of warehouse experience, and a non-violent felony from 5 years ago. Find me 5 fair-chance employers within 20 miles paying $18+/hr that hire forklift operators. List each as: company, address, pay, how to apply, and one tip for my application.</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, v, set, placeholder }: { label: string; v: string; set: (s: string) => void; placeholder?: string }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input
        value={v}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
      />
    </label>
  );
}
