import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { analyzeJob } from "@/lib/ai.functions";
import { loadResume, type ResumeData } from "@/lib/resume-store";
import { Markdown } from "@/components/Markdown";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/job-search")({
  head: () => ({ meta: [{ title: "Job Search Prep — Concordance" }] }),
  component: Page,
});

function Page() {
  const run = useServerFn(analyzeJob);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [jd, setJd] = useState("");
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
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Job Search Preparation</h1>
      <p className="text-muted-foreground mt-2">Paste any job posting. Get a match score, keyword analysis, tailoring tips, and interview prep questions.</p>

      {!resume ? (
        <div className="mt-6 bg-card border border-border rounded-xl p-6">
          <p className="text-sm">Build your resume first so we can compare it to the job.</p>
          <Link to="/resume" className="mt-3 inline-flex rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium">Build Resume</Link>
        </div>
      ) : (
        <div className="mt-6 grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <label className="text-sm font-medium">Paste the job description</label>
            <textarea rows={16} className="w-full rounded-md border border-input bg-background p-3 text-sm" value={jd} onChange={(e) => setJd(e.target.value)} />
            <button onClick={go} disabled={busy || !jd.trim()} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} {busy ? "Analyzing…" : "Analyze Match"}
            </button>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 max-h-[80vh] overflow-y-auto">
            {!out && <p className="text-sm text-muted-foreground">Your match report will appear here.</p>}
            {out && <Markdown>{out}</Markdown>}
          </div>
        </div>
      )}
    </div>
  );
}
