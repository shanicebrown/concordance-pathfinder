import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { parseResume } from "@/lib/ai.functions";
import { buildResume } from "@/lib/concordance-ai.functions";
import type { ResumeDraft } from "@/lib/ai-schemas";
import { resumeDraftToText } from "@/lib/ai-render";
import { sessionId } from "@/lib/ai-session";
import { AiErrorNotice } from "@/components/AiErrorNotice";
import { emptyResume, loadResume, saveResume, type ResumeData } from "@/lib/resume-store";
import { Markdown } from "@/components/Markdown";
import { downloadDocx, downloadTextAsPdf, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { KioskBanner } from "@/components/KioskBanner";
import { CoverLetterOffer } from "@/components/CoverLetterOffer";
import { Download, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { get as getWorkbook } from "@/lib/workbookStore";
import { loadJobTarget } from "@/lib/prep-store";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { Heading } from "@/components/ui/heading";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";


export const Route = createFileRoute("/resume")({
  head: () => ({ meta: [{ title: "Resume Builder — Concordance" }] }),
  component: Page,
});

function Page() {
  const parse = useServerFn(parseResume);
  const generate = useServerFn(buildResume);
  const [resume, setResume] = useState<ResumeData>(emptyResume());
  const [busy, setBusy] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [draft, setDraft] = useState<ResumeDraft | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [acceptedEdits, setAcceptedEdits] = useState<string[]>([]);
  const [rejectedEdits, setRejectedEdits] = useState<string[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [format, setFormat] = useState<"auto" | "chronological" | "functional" | "hybrid">("auto");
  const [targetRole, setTargetRole] = useState("");

  const [workbookImport, setWorkbookImport] = useState<{ education: ResumeData["education"]; experience: string[] } | null>(null);

  useEffect(() => {
    const saved = loadResume();
    if (saved) setResume(saved);

    // A job saved on the Job Board becomes the posting this resume speaks to.
    const target = loadJobTarget();
    if (target) {
      setTargetRole((t) => t || target.jobTitle);
      setJobDescription((d) => d || target.jobDescription);
    }



    // Offer — never force — the education and experience typed in the workbook.
    const wb = getWorkbook();
    const education = wb.education
      .filter((r) => r.school.trim() || r.received.trim())
      .map((r) => ({ school: r.school, degree: r.received, dates: r.dates }));
    const experience = wb.experience.map((r) => r.what).filter((w) => w.trim());
    if (education.length || experience.length) setWorkbookImport({ education, experience });
  }, []);

  function applyWorkbookImport() {
    if (!workbookImport) return;
    const existing = resume.education ?? [];
    const education = [
      ...existing,
      ...(workbookImport.education ?? []).filter((e) => !existing.some((x) => x.school === e.school && x.degree === e.degree)),
    ];
    const history = resume.workHistory ?? [];
    const workHistory = [
      ...history,
      ...workbookImport.experience
        .filter((w) => !history.some((h) => h.title === w))
        .map((w) => ({ title: w, employer: "", dates: "", bullets: [] })),
    ];
    const next = { ...resume, education, workHistory };
    setResume(next);
    saveResume(next);
    setWorkbookImport(null);
  }

  function update<K extends keyof ResumeData>(k: K, v: ResumeData[K]) {
    const next = { ...resume, [k]: v };
    setResume(next);
    saveResume(next);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy("parse");
    try {
      let payload: { text?: string; fileBase64?: string; mimeType?: string } = {};
      const lower = f.name.toLowerCase();
      if (f.type === "application/pdf" || lower.endsWith(".pdf")) {
        payload = { fileBase64: toBase64(await f.arrayBuffer()), mimeType: "application/pdf" };
      } else if (lower.endsWith(".docx")) {
        const mammoth = await import("mammoth/mammoth.browser");
        const { value } = await (mammoth as any).extractRawText({ arrayBuffer: await f.arrayBuffer() });
        if (!value?.trim()) throw new Error("Could not read any text from that Word file.");
        payload = { text: value };
      } else {
        payload = { text: await f.text() };
      }
      const res = await parse({ data: payload });
      if (res.resume) {
        const merged: ResumeData = { ...emptyResume(), ...res.resume };
        setResume(merged);
        saveResume(merged);
      } else {
        alert("We couldn't read any resume details from that file. Try a PDF or DOCX export, or fill the fields in manually.");
      }
    } catch (err) {
      console.error(err);
      alert("Upload failed: " + (err as Error).message);
    } finally {
      setBusy(null);
      e.target.value = "";
    }
  }

function toBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

  async function build(accepted = acceptedEdits) {
    setBusy("generate");
    setAiError(null);
    try {
      const res = await generate({
        data: {
          sessionId: sessionId(),
          resume,
          targetRole,
          format,
          jobDescription: jobDescription,
          acceptedEdits: accepted,
        },
      });
      if (!res.ok) {
        setAiError(res.error);
        return;
      }
      setDraft(res.data);
      setOutput(resumeDraftToText(res.data, resume.name));
      setRejectedEdits([]);
    } catch {
      setAiError("Something interrupted this. Everything you typed is still here — try again.");
    } finally {
      setBusy(null);
    }
  }

  function acceptEdit(change: string) {
    const next = [...acceptedEdits, change];
    setAcceptedEdits(next);
    void build(next);
  }


  return (
    <PageShell>
      <PageHeader
        eyebrow="Weeks 2–4 — Career Readiness Training"
        title="Resume"
        intro="Before you build one, it helps to know what a resume is doing and why. Read this part first — it takes a few minutes and it makes the builder much easier."
      />
      <KioskBanner />

      <ResumeGuide />

      <Card className="mt-8">
        <div className="text-sm font-medium">
          {showBuilder ? "Step 2 of 2 — Build your resume" : "Step 1 of 2 — Learn how a resume works"}
        </div>
        <div className="mt-2 h-2 w-full bg-secondary">
          <div className="h-2 bg-cta transition-all duration-150" style={{ width: showBuilder ? "100%" : "50%" }} />
        </div>
        {!showBuilder && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={() => setShowBuilder(true)}>I've read this — build my resume</Button>
            <Button variant="link" onClick={() => setShowBuilder(true)}>
              Skip ahead to the builder
            </Button>
          </div>
        )}
      </Card>

      <Callout variant="info" className="mt-8">
        <p className="font-medium">Stuck on any of this?</p>
        <p className="measure mt-1 text-sm">
          Your career coach does this with people every day. Bring what you have — even a half-finished page — to your
          next one-on-one and work through it together.
        </p>
      </Callout>

      {showBuilder && workbookImport && (
        <Callout variant="info" className="mt-6">
          <p className="font-medium">You already typed education and experience in your workbook.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {(workbookImport.education?.length ?? 0)} education {(workbookImport.education?.length ?? 0) === 1 ? "entry" : "entries"} and{" "}
            {workbookImport.experience.length} experience {workbookImport.experience.length === 1 ? "entry" : "entries"}. Nothing is added unless you say so.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="solid" size="sm" onClick={applyWorkbookImport}>
              Bring them in
            </Button>
            <Button variant="outline" size="sm" onClick={() => setWorkbookImport(null)}>
              No thanks
            </Button>
          </div>
        </Callout>
      )}

      {showBuilder && (
      <div className="mt-6 grid lg:grid-cols-[1fr_1.1fr] gap-6">
        <Card className="space-y-5">
          <div>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-input px-4 text-sm font-medium hover:border-primary">
              <Upload className="h-4 w-4" />
              {busy === "parse" ? "Parsing…" : "Upload PDF / DOCX / TXT"}
              <input type="file" hidden accept=".pdf,.docx,.txt" onChange={onFile} disabled={busy === "parse"} />
            </label>
          </div>

          <FormatPicker format={format} setFormat={setFormat} />

          <TextField
            label="Target role (optional)"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g., Warehouse Lead"
          />

          <TextAreaField
            label="Paste a job description (optional)"
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the posting here and your resume will speak to it."
          />

          <div className="grid sm:grid-cols-2 gap-3">
            <In label="Full Name" v={resume.name} on={(v) => update("name", v)} />
            <In label="Email" v={resume.email} on={(v) => update("email", v)} />
            <In label="Phone" v={resume.phone} on={(v) => update("phone", v)} />
            <In label="Location" v={resume.location} on={(v) => update("location", v)} />
          </div>

          <Ta label="Professional Summary / Objective" v={resume.summary} on={(v) => update("summary", v)} />

          <Section
            title="Work History"
            items={resume.workHistory || []}
            onChange={(v) => update("workHistory", v)}
            empty={{ title: "", employer: "", dates: "", bullets: [""] }}
            render={(item, set) => (
              <>
                <In label="Job Title" v={item.title} on={(v) => set({ ...item, title: v })} />
                <In label="Employer" v={item.employer} on={(v) => set({ ...item, employer: v })} />
                <In label="Dates" v={item.dates} on={(v) => set({ ...item, dates: v })} />
                <Ta label="Responsibilities (one per line)" v={(item.bullets || []).join("\n")} on={(v) => set({ ...item, bullets: v.split("\n").filter(Boolean) })} />
              </>
            )}
          />

          <Section
            title="Education"
            items={resume.education || []}
            onChange={(v) => update("education", v)}
            empty={{ school: "", degree: "", dates: "" }}
            render={(item, set) => (
              <>
                <In label="School / Program" v={item.school} on={(v) => set({ ...item, school: v })} />
                <In label="Degree / Credential" v={item.degree} on={(v) => set({ ...item, degree: v })} />
                <In label="Dates" v={item.dates} on={(v) => set({ ...item, dates: v })} />
              </>
            )}
          />

          <TaCsv label="Skills (comma separated)" value={resume.skills || []} on={(v) => update("skills", v)} placeholder="Forklift operation, OSHA 10, inventory counts, team communication" />
          <TaCsv label="Certifications & Licenses (comma separated)" value={resume.certifications || []} on={(v) => update("certifications", v)} placeholder="OSHA 10, CDL Class A, ServSafe" />

          <Button onClick={() => build()} disabled={busy === "generate"} className="w-full">
            {busy === "generate" && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy === "generate" ? "Writing your resume…" : "Generate AI Resume"}
          </Button>
        </Card>

        <Card>
          <Heading level={2} size="h3">AI Resume Output</Heading>
          {!output && !aiError && <p className="mt-2 text-sm text-muted-foreground">Fill in the form and click Generate. Your resume will appear here, ready to download.</p>}
          {aiError && <AiErrorNotice message={aiError} onRetry={() => build()} />}
          {output && (
            <>
              <div className="flex flex-wrap gap-2 my-4">
                <Button variant="outline" size="sm" onClick={() => downloadTextAsPdf("resume.pdf", resume.name || "Resume", output)}>
                  <Download className="h-4 w-4" /> PDF
                </Button>
                <EmailArtifact
                  filename="resume.pdf"
                  subject="Your Concordance resume"
                  buildPdfBase64={() => textPdfBase64(resume.name || "Resume", output)}
                />
                <Button variant="outline" size="sm" onClick={() => downloadDocx("resume.doc", resume.name || "Resume", output)}>
                  <Download className="h-4 w-4" /> Word
                </Button>
              </div>
              <div className="bg-background border border-border p-4 max-h-[70dvh] overflow-y-auto">
                <Markdown>{output}</Markdown>
              </div>
            </>
          )}

          {draft && draft.gaps.length > 0 && (
            <Callout variant="info" className="mt-5">
              <p className="text-sm font-medium">Missing pieces — we didn't guess at these</p>
              <ul className="mt-2 space-y-1 text-sm">
                {draft.gaps.map((g, i) => (
                  <li key={i}>
                    <span className="font-medium">{g.missing}:</span> {g.whatToAdd}
                  </li>
                ))}
              </ul>
            </Callout>
          )}

          {draft && draft.suggestedEdits.filter((e) => !acceptedEdits.includes(e.change) && !rejectedEdits.includes(e.id)).length > 0 && (
            <div className="mt-5">
              <p className="font-medium text-sm">Suggested changes — you decide on each one</p>
              <ul className="mt-2 space-y-3">
                {draft.suggestedEdits
                  .filter((e) => !acceptedEdits.includes(e.change) && !rejectedEdits.includes(e.id))
                  .map((e) => (
                    <li key={e.id} className="border border-border p-4 text-sm">
                      <div className="t-label text-xs text-primary">{e.section}</div>
                      <p className="mt-1">{e.change}</p>
                      <p className="mt-1 text-muted-foreground">{e.why}</p>
                      <div className="mt-3 flex gap-2">
                        <Button variant="solid" size="sm" onClick={() => acceptEdit(e.change)} disabled={busy === "generate"}>
                          Use this
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setRejectedEdits((r) => [...r, e.id])}>
                          No thanks
                        </Button>
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          )}

        </Card>
      </div>
      )}

      {showBuilder && output && <CoverLetterOffer resume={resume} />}
    </PageShell>
  );
}

/** The teaching half of this page: what a resume is, before you write one. */
function ResumeGuide() {
  return (
    <div className="mt-8 space-y-4">
      <details open className="border border-border bg-card p-6">
        <summary className="font-semibold cursor-pointer">The anatomy of a resume</summary>
        <div className="mt-4 space-y-3 text-sm measure">
          <p>Every resume is the same six parts, in this order:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li><strong>Your name and how to reach you</strong> — phone and email at the top.</li>
            <li><strong>A short summary</strong> — two or three lines on what you do and what you're after.</li>
            <li><strong>Skills</strong> — the things you can actually do, in plain words.</li>
            <li><strong>Experience</strong> — where you worked, when, and what you did there.</li>
            <li><strong>Education and training</strong> — school, GED, certificates, classes.</li>
            <li><strong>Certifications and licenses</strong> — anything with a card or a number.</li>
          </ol>
          <p>One page is plenty. Two is fine if you've genuinely got two pages of work.</p>
        </div>
      </details>

      <FormatEducation />
      <AprExplainer />

      <details className="border border-border bg-card p-6">
        <summary className="font-semibold cursor-pointer">What counts as experience</summary>
        <div className="mt-4 space-y-3 text-sm measure">
          <p>More than you think. All of this counts and belongs on a resume:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Work you did while incarcerated — kitchen, laundry, maintenance, grounds, clerk work.</li>
            <li>Trades and vocational programs, whether or not you finished.</li>
            <li>Volunteer work, church work, coaching, mentoring.</li>
            <li>Side work — hauling, lawn care, moving, repairs, hair, childcare.</li>
            <li>Running a household, caring for a family member, managing a budget.</li>
          </ul>
          <p>
            You do not have to explain where the work happened on the resume itself. Write the job title, the work, and the
            result. Your career coach will help you prepare for the conversation about your record.
          </p>
        </div>
      </details>
    </div>
  );
}

function FormatPicker({ format, setFormat }: { format: string; setFormat: (s: any) => void }) {
  const opts = [
    { v: "auto", l: "AI picks best" },
    { v: "chronological", l: "Chronological" },
    { v: "functional", l: "Functional" },
    { v: "hybrid", l: "Hybrid" },
  ];
  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium">Resume format</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {opts.map((o) => (
          <Button
            key={o.v}
            variant="outline"
            size="sm"
            aria-pressed={format === o.v}
            onClick={() => setFormat(o.v)}
            className={format === o.v ? "border-primary bg-primary/5 text-primary" : ""}
          >
            {o.l}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Free-typing list field. Keeps the raw text the participant typed (commas,
 * periods, hyphens, slashes, ampersands, apostrophes, pasted text all allowed)
 * and only splits on commas when saving.
 */
function TaCsv({ label, value, on, placeholder }: { label: string; value: string[]; on: (v: string[]) => void; placeholder?: string }) {
  const [raw, setRaw] = useState(value.join(", "));
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!touched) setRaw(value.join(", "));
  }, [value, touched]);
  return (
    <TextAreaField
      label={label}
      rows={3}
      value={raw}
      placeholder={placeholder}
      onChange={(e) => {
        setTouched(true);
        setRaw(e.target.value);
        on(e.target.value.split(",").map((s) => s.trim()).filter(Boolean));
      }}
      onBlur={() => setTouched(false)}
    />
  );
}

/** Plain-language explainer for the APR bullet framework used above. */
function AprExplainer() {
  return (
    <details className="mt-8 border border-border bg-card p-6">
      <summary className="font-semibold cursor-pointer">What does APR mean?</summary>
      <div className="mt-4 text-sm space-y-3">
        <p>APR is the way we write each line under a job. It stands for <strong>Action + Project + Result</strong>.</p>
        <ul className="space-y-1">
          <li><strong>Action</strong> — what you did, starting with a doing word (loaded, trained, tracked).</li>
          <li><strong>Project</strong> — what it was for: the job, the area, the team.</li>
          <li><strong>Result</strong> — what changed because you did it, with a number when you have one.</li>
        </ul>
        <div className="border border-border p-4">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Instead of</div>
          <p>Worked in the warehouse.</p>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mt-3">Write</div>
          <p>Loaded and staged 40+ pallets a shift (Action) for outbound freight (Project), keeping trucks on schedule with zero missed loads in six months (Result).</p>
        </div>
      </div>
    </details>
  );
}

function FormatEducation() {
  return (
    <details className="mt-8 border border-border bg-card p-6">
      <summary className="font-semibold cursor-pointer">Resume format guide</summary>
      <div className="mt-4 grid md:grid-cols-3 gap-4 text-sm">
        {[
          { t: "Chronological", a: ["Most common, recruiters expect it", "Shows clear career growth", "Works for steady work history"], d: ["Highlights gaps", "Less ideal after long breaks"] },
          { t: "Functional", a: ["Hides gaps", "Highlights skills & strengths", "Great after reentry or career change"], d: ["Some recruiters skeptical", "Less common for blue-collar roles"] },
          { t: "Hybrid", a: ["Strong skills section + brief history", "Great balance for reentry", "Best for transferable skills"], d: ["Slightly longer", "Needs careful editing"] },
        ].map((f) => (
          <div key={f.t} className="border border-border p-4">
            <div className="font-semibold text-primary">{f.t}</div>
            <div className="mt-2 text-xs uppercase text-muted-foreground">Advantages</div>
            <ul className="list-disc pl-5">{f.a.map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="mt-2 text-xs uppercase text-muted-foreground">Disadvantages</div>
            <ul className="list-disc pl-5">{f.d.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
    </details>
  );
}

function In({ label, v, on }: { label: string; v?: string; on: (v: string) => void }) {
  return <TextField label={label} value={v || ""} onChange={(e) => on(e.target.value)} />;
}
function Ta({ label, v, on }: { label: string; v?: string; on: (v: string) => void }) {
  return <TextAreaField label={label} rows={3} value={v || ""} onChange={(e) => on(e.target.value)} />;
}

function Section<T>({ title, items, onChange, empty, render }: {
  title: string;
  items: T[];
  onChange: (v: T[]) => void;
  empty: T;
  render: (item: T, set: (v: T) => void) => React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium">{title}</div>
        <Button variant="link" size="sm" flush onClick={() => onChange([...items, structuredClone(empty)])}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="relative space-y-2 border border-border p-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 text-muted-foreground hover:text-destructive"
              aria-label="Remove"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            {render(item, (v) => onChange(items.map((it, j) => (j === i ? v : it))))}
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-muted-foreground">None yet — click Add.</p>}
      </div>
    </div>
  );
}


