import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { researchOptions, explainPlanNarrative } from "@/lib/ai.functions";
import { buildCareerPlan } from "@/lib/concordance-ai.functions";
import { careerPlanToText } from "@/lib/ai-render";
import { sessionId } from "@/lib/ai-session";
import { exportData as loadWorkbook } from "@/lib/workbookStore";
import { AiErrorNotice } from "@/components/AiErrorNotice";
import { loadAssessment, loadResume } from "@/lib/resume-store";
import { loadPrep, loadActionPlan, saveActionPlan } from "@/lib/prep-store";
import { TieredResults, type ResearchOption } from "@/components/TieredResults";
import { Markdown } from "@/components/Markdown";
import { downloadDocx, downloadTextAsPdf, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { KioskBanner } from "@/components/KioskBanner";
import { AlertTriangle, Check, Download, Loader2 } from "lucide-react";

export const Route = createFileRoute("/action-plan")({
  head: () => ({
    meta: [
      { title: "Action Plan — Concordance Career Navigator" },
      { name: "description", content: "Your researched 30/60/90-day Action Plan: named programs, real costs and timelines, and why these steps in this order." },
      { property: "og:title", content: "Action Plan — Concordance Career Navigator" },
      { property: "og:description", content: "A researched 30/60/90-day plan built from your assessment, resume and career exploration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

type Stage = "idle" | "research" | "plan" | "narrative" | "done";

const STAGES: { key: Stage; label: string }[] = [
  { key: "research", label: "Researching programs, employers, costs and timelines" },
  { key: "plan", label: "Building your 30 / 60 / 90-day plan" },
  { key: "narrative", label: "Writing why these steps, in this order" },
];

function Page() {
  const runPlan = useServerFn(buildCareerPlan);
  const runResearch = useServerFn(researchOptions);
  const runNarrative = useServerFn(explainPlanNarrative);

  const [goal, setGoal] = useState("");
  const [location, setLocation] = useState("");
  const [plan, setPlan] = useState<string | null>(null);
  const [narrative, setNarrative] = useState<string | null>(null);
  const [options, setOptions] = useState<ResearchOption[]>([]);
  const [researchFailed, setResearchFailed] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [hasResume, setHasResume] = useState(false);
  const [hasAssess, setHasAssess] = useState(false);
  const [hasPrep, setHasPrep] = useState(false);

  useEffect(() => {
    setHasResume(!!loadResume());
    setHasAssess(!!loadAssessment());
    const prep = loadPrep();
    setHasPrep(!!prep);
    if (prep?.career) setGoal((g) => g || `Build a career as ${prep.career}.`);
    const saved = loadActionPlan();
    if (saved) {
      setPlan(saved.plan);
      setNarrative(saved.research);
      setStage("done");
    }
  }, []);

  const busy = stage !== "idle" && stage !== "done";

  async function go() {
    setPlan(null);
    setNarrative(null);
    setOptions([]);
    setResearchFailed(false);
    setPlanError(null);

    const resume = loadResume() ?? undefined;
    const assessment = loadAssessment() ?? undefined;
    const prep = loadPrep() ?? undefined;

    let found: ResearchOption[] = [];
    setStage("research");
    try {
      const r = await runResearch({
        data: { goal, career: prep?.career, location, resume, assessment, prep },
      });
      found = (r.options || []) as ResearchOption[];
      setOptions(found);
    } catch {
      setResearchFailed(true);
    }

    setStage("plan");
    let planText = "";
    try {
      const res = await runPlan({
        data: {
          sessionId: sessionId(),
          goal,
          assessment: { assessment, resume, prep, researched: found },
          workbook: loadWorkbook(),
        },
      });
      if (!res.ok) {
        setStage("idle");
        setPlanError(res.error);
        return;
      }
      planText = careerPlanToText(res.data);
      setPlan(planText);
    } catch {
      setStage("idle");
      setResearchFailed(true);
      return;
    }

    setStage("narrative");
    let narrativeText: string | null = null;
    try {
      const n = await runNarrative({ data: { goal, plan: planText, options: found } });
      narrativeText = n.narrative;
      setNarrative(narrativeText);
    } catch {
      setResearchFailed(true);
    }

    saveActionPlan({ plan: planText, research: narrativeText });
    setStage("done");
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl">Action Plan</h1>
      <div className="mt-6"><KioskBanner /></div>
      <p className="mt-2 max-w-[68ch] text-ink-muted">
        Your 30 / 60 / 90-day plan, researched against real programs and employers and built from your assessment,
        your resume and your career exploration prep sheet.
      </p>

      <div className="mt-4 text-xs text-ink-muted">
        {hasResume ? "✓ Resume on file" : "○ No resume yet"} · {hasAssess ? "✓ Assessment on file" : "○ No assessment yet"} ·{" "}
        {hasPrep ? "✓ Coach prep sheet on file" : "○ No career exploration prep sheet yet"}
      </div>
      {!hasPrep && (
        <Link to="/career-exploration" className="mt-2 inline-block text-sm text-primary underline">
          Finish Career Exploration first for a sharper plan →
        </Link>
      )}

      <div className="mt-6 space-y-3 border border-border bg-card p-5">
        <label className="block text-sm font-medium">Your top career goal right now</label>
        <textarea
          rows={3}
          className="w-full border border-input bg-background p-3 text-sm"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g., Get hired as a forklift operator within 60 days and earn a CDL within 12 months."
        />
        <label className="block text-sm font-medium">Your city / area (so we can look for programs near you)</label>
        <input
          className="w-full border border-input bg-background p-3 text-sm"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., St. Louis, MO"
        />
        <button onClick={go} disabled={busy || !goal.trim()} className="inline-flex items-center gap-2 bg-cta disabled:opacity-50">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {busy ? "Researching…" : plan ? "Regenerate Action Plan" : "Generate Action Plan"}
        </button>
        <p className="text-xs text-ink-muted">
          This does real research across several steps, so it usually takes one to three minutes. You'll see each step
          finish below as it goes.
        </p>
      </div>

      {stage !== "idle" && (
        <ol className="mt-6 space-y-2 border border-border bg-card p-5 text-sm">
          {STAGES.map((s, i) => {
            const order = ["research", "plan", "narrative"];
            const current = order.indexOf(stage);
            const mine = order.indexOf(s.key);
            const state = stage === "done" || mine < current ? "done" : mine === current ? "active" : "todo";
            return (
              <li key={s.key} className="flex items-center gap-3">
                {state === "done" ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : state === "active" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <span className="h-4 w-4 border border-rule" />
                )}
                <span className={state === "todo" ? "text-ink-muted" : ""}>
                  Step {i + 1}: {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {planError && <AiErrorNotice message={planError} onRetry={go} />}

      {researchFailed && (
        <div className="mt-6 flex gap-3 border border-border bg-secondary p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p>
            The research portion is unavailable right now. Everything below is built from the information already saved
            on this device — the named programs, costs and timelines are missing from this run. Try again later, or ask
            your coach to fill in the specifics.
          </p>
        </div>
      )}

      {options.length > 0 && <TieredResults options={options} source="Action Plan" role={goal} />}

      {plan && (
        <div className="mt-6 border border-border bg-card p-6">
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            <button onClick={() => downloadTextAsPdf("action-plan.pdf", "Action Plan", plan)} className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-sm text-primary-foreground">
              <Download className="h-4 w-4" /> PDF
            </button>
            <EmailArtifact
              filename="action-plan.pdf"
              subject="Your Concordance action plan"
              buildPdfBase64={() => textPdfBase64("Action Plan", plan)}
            />
            <button onClick={() => downloadDocx("action-plan.doc", "Action Plan", plan)} className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-sm text-primary-foreground">
              <Download className="h-4 w-4" /> Word
            </button>
          </div>
          <Markdown>{plan}</Markdown>

          {narrative && (
            <div className="mt-8 border-t border-rule pt-6">
              <h2 className="font-display text-2xl">Why these steps, in this order</h2>
              <p className="mt-3 max-w-[68ch] whitespace-pre-line">{narrative}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
