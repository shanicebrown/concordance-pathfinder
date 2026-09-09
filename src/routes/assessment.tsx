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
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Field, TextAreaField, TextField } from "@/components/ui/field";
import { inputClasses } from "@/components/ui/input";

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

const EDUCATION_OPTIONS = [
  "No high school diploma",
  "HSE / GED",
  "High school diploma",
  "Some college",
  "Associate / Trade",
  "Bachelor's or higher",
];
const TRANSPORT_OPTIONS = ["Own a vehicle", "Rideshare / family", "Public transit", "None yet"];
const LICENSE_OPTIONS = ["Valid", "Suspended", "Expired", "None", "CDL"];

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
    <PageShell>
      <PageHeader
        eyebrow="Week 1 — Career Exploration"
        title="Career Assessment"
        intro="Answer a few questions. Concordance AI will recommend careers, certifications, apprenticeships, and pathways."
      />
      <KioskBanner />

      {!report && (
        <Card className="mt-8 space-y-5">
          <TextAreaField
            label="What jobs have you worked before?"
            rows={2}
            value={form.pastJobs}
            onChange={(e) => setForm({ ...form, pastJobs: e.target.value })}
          />
          <TextAreaField
            label="What tasks do you enjoy doing?"
            rows={2}
            value={form.enjoyedTasks}
            onChange={(e) => setForm({ ...form, enjoyedTasks: e.target.value })}
          />
          <fieldset>
            <legend className="text-sm font-medium">Select what energizes you (choose any)</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {INTERESTS.map((i) => (
                <label
                  key={i}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 border p-3 ${
                    form.interests.includes(i) ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  <input type="checkbox" checked={form.interests.includes(i)} onChange={() => toggle(i)} />
                  <span className="text-sm">{i}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Education level"
              value={form.education}
              options={EDUCATION_OPTIONS}
              onChange={(v) => setForm({ ...form, education: v })}
            />
            <SelectField
              label="Transportation available?"
              value={form.transportation}
              options={TRANSPORT_OPTIONS}
              onChange={(v) => setForm({ ...form, transportation: v })}
            />
            <SelectField
              label="Driver's license status"
              value={form.license}
              options={LICENSE_OPTIONS}
              onChange={(v) => setForm({ ...form, license: v })}
            />
            <TextField
              label="Preferred income (hourly or annual)"
              value={form.income}
              onChange={(e) => setForm({ ...form, income: e.target.value })}
              placeholder="e.g., $18/hr or $40k/yr"
            />
          </div>
          <TextAreaField
            label="Long-term goals (1–3 years from now)"
            rows={3}
            value={form.longTerm}
            onChange={(e) => setForm({ ...form, longTerm: e.target.value })}
          />

          <Button disabled={busy} onClick={submit}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? "Building your assessment…" : "Generate My Career Assessment"}
          </Button>
        </Card>
      )}

      {error && <AiErrorNotice message={error} onRetry={submit} />}

      {match && report && (
        <div className="mt-8">
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadTextAsPdf("career-assessment.pdf", "Career Assessment Report", report)}
            >
              <Download className="h-4 w-4" /> PDF
            </Button>
            <EmailArtifact
              filename="career-assessment.pdf"
              subject="Your Concordance career assessment"
              buildPdfBase64={() => textPdfBase64("Career Assessment Report", report)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadDocx("career-assessment.doc", "Career Assessment", report)}
            >
              <Download className="h-4 w-4" /> Word
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setReport(null);
                setMatch(null);
              }}
            >
              Restart
            </Button>
          </div>
          <CareerMatchResults match={match} />
        </div>
      )}

      <RelatedQuestions />
    </PageShell>
  );
}

/** Workbook p. 27 — asked here because this tab replaces the printed exercise. */
function RelatedQuestions() {
  const { data, setText } = useWorkbook();
  const invest = data.text[RELATED_FIELD_IDS.invest] || "";
  const pathway = data.text[RELATED_FIELD_IDS.pathway] || "";

  return (
    <Card className="mt-8">
      <div className="t-label text-xs text-primary">Workbook p. 27</div>
      <Heading level={2} size="h3" className="mt-1">
        Related Questions
      </Heading>
      <p className="mt-1 text-sm text-muted-foreground">
        Your answers stay on this screen only until you close or refresh the page. Download your workbook to keep them.
      </p>

      <div className="mt-6 space-y-6">
        <fieldset>
          <legend className="text-sm font-medium">{RELATED_Q_INVEST}</legend>
          <div className="mt-2 flex gap-2">
            {["Yes", "No"].map((v) => (
              <Button
                key={v}
                variant="outline"
                size="sm"
                aria-pressed={invest === v}
                onClick={() => setText(RELATED_FIELD_IDS.invest, invest === v ? "" : v)}
                className={invest === v ? "border-primary bg-primary/5 text-primary" : ""}
              >
                {v}
              </Button>
            ))}
          </div>
        </fieldset>

        <TextAreaField
          label={RELATED_Q_FUTURE}
          rows={3}
          defaultValue={data.text[RELATED_FIELD_IDS.future] || ""}
          onBlur={(e) => setText(RELATED_FIELD_IDS.future, e.target.value)}
        />

        <fieldset>
          <legend className="text-sm font-medium">{RELATED_Q_PATHWAY}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {PATHWAY_OPTIONS.map((o) => (
              <Button
                key={o}
                variant="outline"
                size="sm"
                aria-pressed={pathway === o}
                onClick={() => setText(RELATED_FIELD_IDS.pathway, pathway === o ? "" : o)}
                className={pathway === o ? "border-primary bg-primary/5 text-primary" : ""}
              >
                {o}
              </Button>
            ))}
          </div>
        </fieldset>
      </div>
    </Card>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} className={inputClasses} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Field>
  );
}
