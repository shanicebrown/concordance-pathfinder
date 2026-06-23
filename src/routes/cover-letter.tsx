import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateCoverLetter } from "@/lib/ai.functions";
import { loadResume, type ResumeData } from "@/lib/resume-store";
import { Markdown } from "@/components/Markdown";
import { downloadDocx, downloadTextAsPdf } from "@/lib/pdf";
import { Download, Loader2 } from "lucide-react";

export const Route = createFileRoute("/cover-letter")({
  head: () => ({ meta: [{ title: "Cover Letter Builder — Concordance" }] }),
  component: Page,
});

function Page() {
  const run = useServerFn(generateCoverLetter);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [jobTitle, setJobTitle] = useState("");
  const [employer, setEmployer] = useState("");
  const [jd, setJd] = useState("");
  const [style, setStyle] = useState<"professional" | "ats" | "entry-level" | "reentry-friendly">("professional");
  const [busy, setBusy] = useState(false);
  const [letter, setLetter] = useState<string | null>(null);

  useEffect(() => { setResume(loadResume()); }, []);

  async function go() {
    if (!resume) return;
    setBusy(true);
    setLetter(null);
    try {
      const { letter } = await run({ data: { resume, jobTitle, employer, jobDescription: jd, style } });
      setLetter(letter);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Cover Letter Builder</h1>
      <p className="text-muted-foreground mt-2">Uses your saved resume — no need to re-enter information.</p>

      {!resume && (
        <div className="mt-6 bg-card border border-border rounded-xl p-6">
          <p className="text-sm">No resume on file yet. Build one first to auto-fill your cover letter.</p>
          <Link to="/resume" className="mt-3 inline-flex rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium">Build Resume</Link>
        </div>
      )}

      {resume && (
        <div className="mt-6 grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <div className="text-xs text-muted-foreground">Using resume for <strong className="text-foreground">{resume.name || "(unnamed)"}</strong></div>
            <div>
              <label className="text-sm font-medium block mb-1">Style</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { v: "professional", l: "Professional" },
                  { v: "ats", l: "ATS-friendly" },
                  { v: "entry-level", l: "Entry-level" },
                  { v: "reentry-friendly", l: "Reentry-friendly" },
                ].map((o) => (
                  <button key={o.v} onClick={() => setStyle(o.v as any)} className={`text-sm rounded-md border px-3 py-2 ${style === o.v ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-accent"}`}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>
            <Input label="Job Title" v={jobTitle} on={setJobTitle} placeholder="e.g., Warehouse Associate" />
            <Input label="Employer" v={employer} on={setEmployer} placeholder="e.g., Acme Logistics" />
            <div>
              <label className="text-sm font-medium block mb-1">Job Description (paste)</label>
              <textarea rows={8} className={inp} value={jd} onChange={(e) => setJd(e.target.value)} />
            </div>
            <button disabled={busy || !jobTitle || !employer} onClick={go} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} {busy ? "Writing…" : "Generate Cover Letter"}
            </button>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            {!letter && <p className="text-sm text-muted-foreground">Your AI cover letter will appear here.</p>}
            {letter && (
              <>
                <div className="flex flex-wrap gap-2 mb-3">
                  <button onClick={() => downloadTextAsPdf("cover-letter.pdf", "Cover Letter", letter)} className={btn}>
                    <Download className="w-4 h-4" /> PDF
                  </button>
                  <button onClick={() => downloadDocx("cover-letter.doc", "Cover Letter", letter)} className={btn}>
                    <Download className="w-4 h-4" /> Word
                  </button>
                </div>
                <textarea value={letter} onChange={(e) => setLetter(e.target.value)} className="w-full min-h-[60vh] rounded-md border border-input bg-background p-4 text-sm font-mono" />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, v, on, placeholder }: { label: string; v: string; on: (s: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="text-sm font-medium block mb-1">{label}</label>
      <input className={inp} value={v} onChange={(e) => on(e.target.value)} placeholder={placeholder} />
    </div>
  );
}
const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
const btn = "inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm hover:opacity-90";
