import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { matchCareers } from "@/lib/concordance-ai.functions";
import type { CareerMatch } from "@/lib/ai-schemas";
import { careerMatchToText } from "@/lib/ai-render";
import { sessionId } from "@/lib/ai-session";
import { AiErrorNotice } from "@/components/AiErrorNotice";
import { saveAssessment } from "@/lib/resume-store";
import { CareerMatchResults } from "@/components/CareerMatchResults";
import { downloadTextAsPdf, downloadDocx, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { KioskBanner } from "@/components/KioskBanner";
import { Download, Loader2 } from "lucide-react";
import { PATHWAY_OPTIONS, RELATED_FIELD_IDS, RELATED_Q_FUTURE, RELATED_Q_INVEST, RELATED_Q_PATHWAY } from "@/data/curriculum";
import { useWorkbook } from "@/lib/workbookStore";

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
  const run = useServerFn(matchCareers);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [match, setMatch] = useState<CareerMatch | null>(null);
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
    setError(null);
    setReport(null);
    setMatch(null);
    try {
      const res = await run({
        data: {
          sessionId: sessionId(),
          tally: {},
          interests: form.interests,
          strengths: form.enjoyedTasks ? [form.enjoyedTasks] : [],
          values: form.longTerm ? [form.longTerm] : [],
          education: form.education,
          workExperience: form.pastJobs ? form.pastJobs.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean) : [],
          notes: [
            form.transportation && `Transportation: ${form.transportation}`,
            form.license && `Driver's license: ${form.license}`,
            form.income && `Income they're aiming for: ${form.income}`,
          ]
            .filter(Boolean)
            .join(". "),
        },
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMatch(res.data);
      const text = careerMatchToText(res.data);
      setReport(text);
      saveAssessment(text);
    } catch {
      setError("Something interrupted this. Your answers are still here — try again.");
    } finally {
      setBusy(false);
    }
  }


  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Career Assessment</h1>
      <div className="mt-6"><KioskBanner /></div>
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

      {error && <AiErrorNotice message={error} onRetry={submit} />}

      {match && report && (
        <div className="mt-8">
          <div className="flex flex-wrap gap-2 justify-end">
            <button onClick={() => downloadTextAsPdf("career-assessment.pdf", "Career Assessment Report", report)} className={btn}>
              <Download className="w-4 h-4" /> PDF
            </button>
            <EmailArtifact
              filename="career-assessment.pdf"
              subject="Your Concordance career assessment"
              buildPdfBase64={() => textPdfBase64("Career Assessment Report", report)}
            />
            <button onClick={() => downloadDocx("career-assessment.doc", "Career Assessment", report)} className={btn}>
              <Download className="w-4 h-4" /> Word
            </button>
            <button onClick={() => { setReport(null); setMatch(null); }} className={btnAlt}>Restart</button>
          </div>
          <CareerMatchResults match={match} />
        </div>
      )}


      <RelatedQuestions />
    </div>
  );
}

/** Workbook p. 27 — asked here because this tab replaces the printed exercise. */
function RelatedQuestions() {
  const { data, setText } = useWorkbook();
  const invest = data.text[RELATED_FIELD_IDS.invest] || "";
  const pathway = data.text[RELATED_FIELD_IDS.pathway] || "";

  return (
    <section className="mt-8 bg-card border border-border rounded-xl p-6">
      <div className="text-xs uppercase tracking-wider text-primary font-semibold">Workbook p. 27</div>
      <h2 className="text-xl font-semibold mt-1">Related Questions</h2>
      <p className="text-sm text-muted-foreground mt-1">
        Your answers stay on this screen only until you close or refresh the page. Download your workbook to keep them.
      </p>

      <div className="mt-6 space-y-6">
        <fieldset>
          <legend className="text-sm font-medium">{RELATED_Q_INVEST}</legend>
          <div className="mt-2 flex gap-2">
            {["Yes", "No"].map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={invest === v}
                onClick={() => setText(RELATED_FIELD_IDS.invest, invest === v ? "" : v)}
                className={`min-h-[44px] rounded-md border px-5 text-sm font-medium ${invest === v ? "border-primary bg-primary/5 text-primary" : "border-input"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>

        <Field label={RELATED_Q_FUTURE}>
          <textarea
            className={inp}
            rows={3}
            defaultValue={data.text[RELATED_FIELD_IDS.future] || ""}
            onBlur={(e) => setText(RELATED_FIELD_IDS.future, e.target.value)}
          />
        </Field>

        <fieldset>
          <legend className="text-sm font-medium">{RELATED_Q_PATHWAY}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {PATHWAY_OPTIONS.map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={pathway === o}
                onClick={() => setText(RELATED_FIELD_IDS.pathway, pathway === o ? "" : o)}
                className={`min-h-[44px] rounded-md border px-4 text-sm font-medium ${pathway === o ? "border-primary bg-primary/5 text-primary" : "border-input"}`}
              >
                {o}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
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
