import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateAssessment } from "@/lib/ai.functions";
import { saveAssessment } from "@/lib/resume-store";
import { Markdown } from "@/components/Markdown";
import { downloadTextAsPdf, downloadDocx } from "@/lib/pdf";
import { Download, Loader2 } from "lucide-react";

export const Route = createFileRoute("/assessment")({
  head: () => ({ meta: [{ title: "Career Assessment — Concordance" }] }),
  component: Page,
});

const INTERESTS = [
  "Working with people",
  "Working outdoors",
  "Working with tools",
  "Working independently",
  "Leading others",
  "Working with technology",
];

function Page() {
  const run = useServerFn(generateAssessment);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [form, setForm] = useState({
    pastJobs: "",
    enjoyedTasks: "",
    interests: [] as string[],
    education: "",
    transportation: "",
    license: "",
    income: "",
    longTerm: "",
  });

  function toggle(i: string) {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i],
    }));
  }

  async function submit() {
    setBusy(true);
    setReport(null);
    try {
      const { report } = await run({ data: { answers: form } });
      setReport(report);
      saveAssessment(report);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Career Assessment</h1>
      <p className="text-muted-foreground mt-2">
        Answer a few questions. Concordance AI will recommend careers, certifications, apprenticeships, and pathways.
      </p>

      {!report && (
        <div className="mt-8 space-y-5 bg-card border border-border rounded-xl p-6">
          <Field label="What jobs have you worked before?">
            <textarea className={inp} rows={2} value={form.pastJobs} onChange={(e) => setForm({ ...form, pastJobs: e.target.value })} />
          </Field>
          <Field label="What tasks do you enjoy doing?">
            <textarea className={inp} rows={2} value={form.enjoyedTasks} onChange={(e) => setForm({ ...form, enjoyedTasks: e.target.value })} />
          </Field>
          <Field label="Select what energizes you (choose any)">
            <div className="grid sm:grid-cols-2 gap-2">
              {INTERESTS.map((i) => (
                <label key={i} className={`flex items-center gap-2 p-3 rounded-md border cursor-pointer ${form.interests.includes(i) ? "border-primary bg-primary/5" : "border-border"}`}>
                  <input type="checkbox" checked={form.interests.includes(i)} onChange={() => toggle(i)} />
                  <span className="text-sm">{i}</span>
                </label>
              ))}
            </div>
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Education level">
              <select className={inp} value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })}>
                <option value="">Select…</option>
                <option>No high school diploma</option>
                <option>HSE / GED</option>
                <option>High school diploma</option>
                <option>Some college</option>
                <option>Associate / Trade</option>
                <option>Bachelor's or higher</option>
              </select>
            </Field>
            <Field label="Transportation available?">
              <select className={inp} value={form.transportation} onChange={(e) => setForm({ ...form, transportation: e.target.value })}>
                <option value="">Select…</option>
                <option>Own a vehicle</option>
                <option>Rideshare / family</option>
                <option>Public transit</option>
                <option>None yet</option>
              </select>
            </Field>
            <Field label="Driver's license status">
              <select className={inp} value={form.license} onChange={(e) => setForm({ ...form, license: e.target.value })}>
                <option value="">Select…</option>
                <option>Valid</option>
                <option>Suspended</option>
                <option>Expired</option>
                <option>None</option>
                <option>CDL</option>
              </select>
            </Field>
            <Field label="Preferred income (hourly or annual)">
              <input className={inp} value={form.income} onChange={(e) => setForm({ ...form, income: e.target.value })} placeholder="e.g., $18/hr or $40k/yr" />
            </Field>
          </div>
          <Field label="Long-term goals (1–3 years from now)">
            <textarea className={inp} rows={3} value={form.longTerm} onChange={(e) => setForm({ ...form, longTerm: e.target.value })} />
          </Field>

          <button
            disabled={busy}
            onClick={submit}
            className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {busy ? "Building your assessment…" : "Generate My Career Assessment"}
          </button>
        </div>
      )}

      {report && (
        <div className="mt-8 bg-card border border-border rounded-xl p-6">
          <div className="flex flex-wrap gap-2 mb-4 justify-end">
            <button onClick={() => downloadTextAsPdf("career-assessment.pdf", "Career Assessment Report", report)} className={btn}>
              <Download className="w-4 h-4" /> PDF
            </button>
            <button onClick={() => downloadDocx("career-assessment.doc", "Career Assessment", report)} className={btn}>
              <Download className="w-4 h-4" /> Word
            </button>
            <button onClick={() => setReport(null)} className={btnAlt}>Restart</button>
          </div>
          <Markdown>{report}</Markdown>
        </div>
      )}
    </div>
  );
}

const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
const btn = "inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm hover:opacity-90";
const btnAlt = "inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      {children}
    </div>
  );
}
