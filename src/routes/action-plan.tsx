import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateActionPlan } from "@/lib/ai.functions";
import { loadAssessment, loadResume } from "@/lib/resume-store";
import { Markdown } from "@/components/Markdown";
import { downloadDocx, downloadTextAsPdf } from "@/lib/pdf";
import { Download, Loader2 } from "lucide-react";

export const Route = createFileRoute("/action-plan")({
  head: () => ({ meta: [{ title: "Career Action Plan — Concordance" }] }),
  component: Page,
});

function Page() {
  const run = useServerFn(generateActionPlan);
  const [goal, setGoal] = useState("");
  const [plan, setPlan] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [hasResume, setHasResume] = useState(false);
  const [hasAssess, setHasAssess] = useState(false);

  useEffect(() => {
    setHasResume(!!loadResume());
    setHasAssess(!!loadAssessment());
  }, []);

  async function go() {
    setBusy(true); setPlan(null);
    try {
      const { plan } = await run({ data: {
        goal,
        resume: loadResume() ?? undefined,
        assessment: loadAssessment() ?? undefined,
      }});
      setPlan(plan);
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Career Action Plan</h1>
      <p className="text-muted-foreground mt-2">Personalized 30 / 60 / 90-day plan that pulls from your resume and assessment.</p>

      <div className="mt-4 text-xs text-muted-foreground">
        {hasResume ? "✓ Resume on file" : "○ No resume yet"} · {hasAssess ? "✓ Assessment on file" : "○ No assessment yet"}
      </div>

      <div className="mt-6 bg-card border border-border rounded-xl p-5 space-y-3">
        <label className="text-sm font-medium">Your top career goal right now</label>
        <textarea rows={3} className="w-full rounded-md border border-input bg-background p-3 text-sm" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g., Get hired as a forklift operator within 60 days and earn a CDL within 12 months." />
        <button onClick={go} disabled={busy || !goal.trim()} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} {busy ? "Building your plan…" : "Generate Action Plan"}
        </button>
      </div>

      {plan && (
        <div className="mt-6 bg-card border border-border rounded-xl p-6">
          <div className="flex flex-wrap gap-2 justify-end mb-4">
            <button onClick={() => downloadTextAsPdf("action-plan.pdf", "Career Action Plan", plan)} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm hover:opacity-90"><Download className="w-4 h-4" /> PDF</button>
            <button onClick={() => downloadDocx("action-plan.doc", "Career Action Plan", plan)} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm hover:opacity-90"><Download className="w-4 h-4" /> Word</button>
          </div>
          <Markdown>{plan}</Markdown>
        </div>
      )}
    </div>
  );
}
