import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { analyzeJob } from "@/lib/ai.functions";
import { loadResume, type ResumeData } from "@/lib/resume-store";
import { Markdown } from "@/components/Markdown";
import { StepFooter } from "@/components/StepFooter";
import { saveJobTarget } from "@/lib/prep-store";
import { classifyTier, TIER3_COPY } from "@/lib/tiers";
import { TierBadge } from "@/components/TieredResults";
import { logLead } from "@/lib/leads";
import { Info, Loader2 } from "lucide-react";

export const Route = createFileRoute("/job-match")({
  head: () => ({
    meta: [
      { title: "Job Match — Concordance Career Navigator" },
      { name: "description", content: "Paste a job posting you already found and see how well your resume matches it, plus exactly what to change." },
      { property: "og:title", content: "Job Match — Concordance Career Navigator" },
      { property: "og:description", content: "A matching tool, not a job board: score your resume against any posting and close the gaps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const run = useServerFn(analyzeJob);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [jd, setJd] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [employer, setEmployer] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<string | null>(null);

  useEffect(() => setResume(loadResume()), []);

  async function go() {
    if (!resume) return;
    setBusy(true);
    setOut(null);
    try {
      const r = await run({ data: { resume, jobDescription: jd } });
      setOut(r.analysis);
      saveJobTarget({ jobTitle, employer, jobDescription: jd });
      if (employer.trim() && classifyTier(employer) === 3) {
        logLead({ employer, source: "Job Match", role: jobTitle || "(role not named)" });
      }
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Job Match</h1>
      <p className="text-muted-foreground mt-2">
        Bring a posting you've already found and we'll show you how close you are — and exactly what to change.
      </p>

      <div className="mt-4 flex gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
        <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <p>
          <strong>This is a matching tool, not a job board.</strong> Concordance Career Navigator doesn't list or apply to
          jobs for you. Find a posting on Indeed, a state job bank, or from your employment specialist, paste it below,
          and we'll score the match, pull out the keywords, and tell you how to tailor your resume before you apply.
        </p>
      </div>

      {!resume ? (
        <div className="mt-6 bg-card border border-border rounded-xl p-6">
          <p className="text-sm">Build your resume first so we can compare it to the posting.</p>
          <Link to="/resume" className="mt-3 inline-flex rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium">Build Resume</Link>
        </div>
      ) : (
        <div className="mt-6 grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium block mb-1">Job title</label>
                <input className="w-full rounded-md border border-input bg-background p-2 text-sm" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g., Forklift Operator" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Employer</label>
                <input className="w-full rounded-md border border-input bg-background p-2 text-sm" value={employer} onChange={(e) => setEmployer(e.target.value)} placeholder="e.g., Midwest Logistics" />
              </div>
            </div>
            {employer.trim() && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <TierBadge tier={classifyTier(employer)} />
                {classifyTier(employer) === 3 && <span>{TIER3_COPY}</span>}
              </div>
            )}
            <label className="text-sm font-medium">Paste the job posting</label>
            <textarea rows={16} className="w-full rounded-md border border-input bg-background p-3 text-sm" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the full posting — title, duties, requirements." />
            <button onClick={go} disabled={busy || !jd.trim()} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} {busy ? "Analyzing…" : "Check My Match"}
            </button>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 max-h-[80vh] overflow-y-auto">
            {!out && <p className="text-sm text-muted-foreground">Your match report will appear here.</p>}
            {out && <Markdown>{out}</Markdown>}
          </div>
        </div>
      )}

      <StepFooter step={5} done={!!out} />
    </div>
  );
}

