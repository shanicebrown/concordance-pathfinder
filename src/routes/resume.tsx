import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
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
import { RESUME_CURRICULUM as C, RESUME_STEPS } from "@/data/curriculum";
import { StepIndicator } from "@/components/curriculum/StepIndicator";
import { StepSection } from "@/components/curriculum/StepSection";
import { TrueFalse } from "@/components/curriculum/TrueFalse";
import { CopyButton } from "@/components/curriculum/CopyButton";
import { SlideFigure } from "@/components/curriculum/SlideFigure";
import {
  filledReferences,
  filledSkills,
  getCurriculumNotes,
  referencesBlock,
  saveNamedSkills,
  saveReferences,
  type NamedSkill,
  type ReferenceEntry,
} from "@/lib/curriculum-store";

export const Route = createFileRoute("/resume")({
  head: () => ({ meta: [{ title: "Resume Builder — Concordance" }] }),
  component: Page,
});

function Page() {
  const [open, setOpen] = useState(RESUME_STEPS[0].id);
  const [visited, setVisited] = useState<string[]>([RESUME_STEPS[0].id]);

  function goTo(id: string) {
    setOpen(id);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  function next(i: number) {
    const step = RESUME_STEPS[i + 1];
    if (step) goTo(step.id);
  }

  const guideStepIds = RESUME_STEPS.slice(0, 7).map((s) => s.id);
  const skippedGuide = guideStepIds.some((id) => !visited.includes(id));

  const body: Record<string, React.ReactNode> = {
    skills: <StepSkills />,
    "what-a-resume-is": <StepWhatAResumeIs />,
    templates: <StepTemplates />,
    "writing-well": <StepWritingWell />,
    summary: <StepSummary />,
    "google-docs": <StepGoogleDocs />,
    references: <StepReferences />,
    "build-yours": <StepBuildYours skippedGuide={skippedGuide} />,
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Weeks 2–4 — Career Readiness Training"
        title="Resume"
        intro="Work through the guide first. Each step is short. The builder is waiting at the end."
      />
      <KioskBanner />

      <StepIndicator steps={RESUME_STEPS} activeId={open} visited={visited} onSelect={goTo} />

      <div className="mt-6 space-y-4">
        {RESUME_STEPS.map((s, i) => (
          <StepSection
            key={s.id}
            id={s.id}
            index={i + 1}
            total={RESUME_STEPS.length}
            title={stepTitle(s.id)}
            open={open === s.id}
            onToggle={() => (open === s.id ? setOpen("") : goTo(s.id))}
            onNext={i < RESUME_STEPS.length - 1 ? () => next(i) : undefined}
          >
            {body[s.id]}
          </StepSection>
        ))}
      </div>
    </PageShell>
  );
}

function stepTitle(id: string) {
  switch (id) {
    case "skills":
      return C.skills.title;
    case "what-a-resume-is":
      return C.whatAResumeIs.title;
    case "templates":
      return C.templates.title;
    case "writing-well":
      return C.writingWell.title;
    case "summary":
      return C.summary.title;
    case "google-docs":
      return C.googleDocs.title;
    case "references":
      return C.references.title;
    default:
      return C.buildYours.title;
  }
}

/* ---------------------------------------------------------------- */
/* Step 1 — Know Your Skills                                         */
/* ---------------------------------------------------------------- */

function ChipList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {items.map((x) => (
        <li key={x} className="border border-border bg-background px-3 py-1 text-sm">
          {x}
        </li>
      ))}
    </ul>
  );
}

function Lines({ lines, className }: { lines: readonly string[]; className?: string }) {
  return (
    <div className={className}>
      {lines.map((l, i) => (
        <p key={i} className="measure mt-2 first:mt-0">
          {l}
        </p>
      ))}
    </div>
  );
}

function StepSkills() {
  const s = C.skills;
  const [rows, setRows] = useState<NamedSkill[]>(() => getCurriculumNotes().skills);
  const [saved, setSaved] = useState(false);

  function set(i: number, patch: Partial<NamedSkill>) {
    setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)));
    setSaved(false);
  }

  function save() {
    saveNamedSkills(rows);
    const named = rows.map((r) => r.skill.trim()).filter(Boolean);
    if (named.length) {
      const current = loadResume() ?? emptyResume();
      const skills = [...(current.skills ?? [])];
      for (const n of named) if (!skills.includes(n)) skills.push(n);
      saveResume({ ...current, skills });
    }
    setSaved(true);
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border border-border p-5">
          <Heading level={3} size="h3">
            {s.hard.title}
          </Heading>
          <Lines lines={s.hard.lines} className="mt-3 text-sm" />
          <ChipList items={s.hard.examples} />
        </div>
        <div className="border border-border p-5">
          <Heading level={3} size="h3">
            {s.soft.title}
          </Heading>
          <Lines lines={s.soft.lines} className="mt-3 text-sm" />
          <ChipList items={s.soft.examples} />
        </div>
      </div>

      <div className="border border-border p-5">
        <Heading level={3} size="h3">
          {s.transferrable.title}
        </Heading>
        <Lines lines={s.transferrable.lines} className="mt-3 text-sm" />
        <ChipList items={s.transferrable.examples} />
      </div>

      <Callout variant="action">
        <p className="pull-quote !pl-0 !border-0">&ldquo;{s.name.quote}&rdquo;</p>
        <Lines lines={s.name.lines} className="mt-3 text-sm" />

        <div className="mt-5 space-y-3">
          {rows.map((row, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-2">
              <TextField
                label={`${s.name.skillLabel} ${i + 1}`}
                value={row.skill}
                onChange={(e) => set(i, { skill: e.target.value })}
              />
              <TextField
                label={s.name.howLabel}
                value={row.how}
                onChange={(e) => set(i, { how: e.target.value })}
              />
            </div>
          ))}
        </div>

        <div className="no-print mt-4 flex flex-wrap items-center gap-3">
          <Button variant="solid" size="md" onClick={save}>
            Save to my notes
          </Button>
          {saved && <span className="text-sm font-medium text-primary">Saved for this session.</span>}
        </div>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 2 — What a Resume Actually Is                                */
/* ---------------------------------------------------------------- */

function StepWhatAResumeIs() {
  const s = C.whatAResumeIs;
  return (
    <div className="space-y-8">
      <TrueFalse items={s.quiz} />

      <blockquote className="border-l-4 border-cta bg-secondary p-6">
        {s.pullQuote.map((p, i) => (
          <p key={i} className={i === 0 ? "pull-quote !border-0 !pl-0" : "mt-4 font-display text-xl text-primary"}>
            {p}
          </p>
        ))}
      </blockquote>

      <div>
        <Heading level={3} size="h3">
          {s.hacksTitle}
        </Heading>
        <ul className="mt-3 space-y-3">
          {s.hacks.map((hack, i) => (
            <li key={i} className="border border-border p-4">
              <Lines lines={hack} className="text-sm" />
            </li>
          ))}
        </ul>
      </div>

      <Callout variant="info">
        <p className="font-medium">{s.careerPlan.title}</p>
        <ol className="measure mt-2 list-decimal space-y-1 pl-5 text-sm">
          {s.careerPlan.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <p className="measure mt-3 text-sm">{s.careerPlan.note}</p>
        <Link to={s.careerPlan.linkTo} className="mt-3 inline-block text-primary underline">
          {s.careerPlan.linkLabel}
        </Link>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 3 — Templates                                                */
/* ---------------------------------------------------------------- */

function StepTemplates() {
  const s = C.templates;
  return (
    <div className="space-y-8">
      <div>
        <Heading level={3} size="h3">
          {s.whereTitle}
        </Heading>
        <ul className="measure mt-3 list-disc space-y-1 pl-5">
          {s.where.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <Lines lines={s.whereNote} className="mt-3 text-sm" />
      </div>

      <Callout variant="action">
        <p className="font-medium">{s.recommendation.title}</p>
        <p className="measure mt-1 text-sm">{s.recommendation.body}</p>
      </Callout>

      <div>
        <Heading level={3} size="h3">
          {s.concordanceTitle}
        </Heading>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {s.cards.map((card) => (
            <div key={card.title} className="border border-border p-5">
              <Heading level={4} size="h3">
                {card.title}
              </Heading>
              <Lines lines={card.lines} className="mt-2 text-sm" />
              <p className="mt-3 text-sm">
                <span className="font-medium">Best for:</span> {card.bestFor}
              </p>
            </div>
          ))}
        </div>
        <p className="measure mt-4 text-sm">{s.footnote}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 4 — Writing Well                                             */
/* ---------------------------------------------------------------- */

function StepWritingWell() {
  const s = C.writingWell;
  return (
    <div className="space-y-8">
      <div>
        <Heading level={3} size="h3">
          {s.tipsTitle}
        </Heading>
        <ul className="measure mt-3 list-disc space-y-1 pl-5">
          {s.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>

      <div>
        <Heading level={3} size="h3">
          {s.verbsTitle}
        </Heading>
        <p className="mt-1 text-sm text-muted-foreground">{s.verbsNote}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {s.verbs.map((v) => (
            <CopyButton key={v} text={v} label={v} variant="outline" />
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="border border-border p-5">
          <Heading level={3} size="h3">
            {s.strong.title}
          </Heading>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {s.strong.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="border border-border p-5">
          <Heading level={3} size="h3">
            {s.weak.title}
          </Heading>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {s.weak.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <Heading level={3} size="h3">
          {s.grammarTitle}
        </Heading>
        <ul className="mt-3 space-y-3">
          {s.grammar.map((g) => (
            <li key={g.rule} className="border border-border p-4">
              <p className="measure font-medium">{g.rule}</p>
              {g.examples.map((ex) => (
                <p key={ex} className="measure mt-2 border-l-4 border-primary pl-4 text-sm italic">
                  &ldquo;{ex}&rdquo;
                </p>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 5 — Your Summary                                             */
/* ---------------------------------------------------------------- */

function StepSummary() {
  const s = C.summary;
  const ex1 = s.examples[0];
  const [guess, setGuess] = useState({ hard: "", soft: "" });
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="space-y-8">
      <div>
        <Heading level={3} size="h3">
          {s.introTitle}
        </Heading>
        <Lines lines={s.intro} className="mt-3 text-sm" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {[s.summaryCard, s.objectiveCard].map((card) => (
            <div key={card.title} className="border border-border p-5">
              <Heading level={4} size="h3">
                {card.title}
              </Heading>
              <Lines lines={card.lines} className="mt-2 text-sm" />
            </div>
          ))}
        </div>
      </div>

      <div>
        <TrueFalse items={s.quiz} />
        <Lines lines={s.quizFollowUp} className="mt-3 text-sm" />
        <Callout variant="info" className="mt-3">
          <p className="text-sm">{s.noSummaryCaption}</p>
        </Callout>
      </div>

      <Callout variant="action">
        <p className="font-medium">{s.whoTitle}</p>
        <ul className="measure mt-2 list-disc space-y-1 pl-5 text-sm">
          {s.who.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </Callout>

      <div>
        <Heading level={3} size="h3">
          {s.placementTitle}
        </Heading>
        <Lines lines={s.placement} className="mt-3 text-sm" />
        <p className="measure mt-3 text-sm text-muted-foreground">{s.placementNote}</p>
      </div>

      <div>
        <Heading level={3} size="h3">
          {s.examplesTitle}
        </Heading>
        <div className="mt-4 space-y-4">
          {s.examples.map((ex) => (
            <div key={ex.title} className="border border-border p-5">
              <Heading level={4} size="h3">
                {ex.title}
              </Heading>
              {"note" in ex && ex.note && <p className="measure mt-2 text-sm">{ex.note}</p>}
              <p className="measure mt-3 italic">&ldquo;{ex.text}&rdquo;</p>
              <div className="no-print mt-3">
                <CopyButton text={ex.text} label="Copy example" />
              </div>

              {ex.title === ex1.title && ex1.exercise && (
                <div className="mt-5 border-t border-border pt-4">
                  <p className="font-medium">{ex1.exercise.prompt}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <TextField
                      label={ex1.exercise.hardLabel}
                      value={guess.hard}
                      onChange={(e) => setGuess((g) => ({ ...g, hard: e.target.value }))}
                    />
                    <TextField
                      label={ex1.exercise.softLabel}
                      value={guess.soft}
                      onChange={(e) => setGuess((g) => ({ ...g, soft: e.target.value }))}
                    />
                  </div>
                  <div className="no-print mt-3">
                    <Button variant="outline" size="md" onClick={() => setRevealed(!revealed)}>
                      {revealed ? "Hide the answer" : "Show the answer"}
                    </Button>
                  </div>
                  {revealed && (
                    <Callout variant="info" className="mt-3">
                      <p className="text-sm">
                        <span className="font-medium">{ex1.exercise.hardLabel}:</span> {ex1.exercise.hardAnswer}
                      </p>
                      <p className="mt-1 text-sm">
                        <span className="font-medium">{ex1.exercise.softLabel}:</span> {ex1.exercise.softAnswer}
                      </p>
                    </Callout>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 6 — Google Docs                                              */
/* ---------------------------------------------------------------- */

function StepGoogleDocs() {
  const s = C.googleDocs;
  return (
    <div className="space-y-8">
      <div>
        <Lines lines={s.intro} className="text-sm" />
        <ul className="measure mt-3 list-disc space-y-1 pl-5">
          {s.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>

      <Callout variant="action">
        <p className="font-medium">{s.goodNews.title}</p>
        <Lines lines={s.goodNews.lines} className="mt-2 text-sm" />
      </Callout>

      <ol className="space-y-6">
        {s.walkthrough.map((step, i) => (
          <li key={step.title} className="border border-border p-5">
            <div className="flex items-baseline gap-3">
              <span aria-hidden className="font-display text-2xl text-primary">
                {i + 1}
              </span>
              <Heading level={3} size="h3">
                {step.title}
              </Heading>
            </div>
            <Lines lines={step.lines} className="mt-3 text-sm" />
            <SlideFigure src={step.image} alt={step.alt} />
          </li>
        ))}
      </ol>

      <Callout variant="info">
        <p className="measure text-sm font-medium">{s.closingNote}</p>
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 7 — References                                               */
/* ---------------------------------------------------------------- */

function StepReferences() {
  const s = C.references;
  const [rows, setRows] = useState<ReferenceEntry[]>(() => getCurriculumNotes().references);
  const [saved, setSaved] = useState(false);

  function set(i: number, patch: Partial<ReferenceEntry>) {
    const next = rows.map((r, j) => (j === i ? { ...r, ...patch } : r));
    setRows(next);
    saveReferences(next);
    setSaved(true);
  }

  const scriptText = s.script.map((l) => `${l.speaker}: "${l.line}"`).join("\n\n");

  return (
    <div className="space-y-8">
      <Lines lines={s.intro} className="text-sm" />

      <div className="grid gap-4 md:grid-cols-3">
        {s.cards.map((card, i) => (
          <div key={card.title} className="space-y-3 border border-border p-5">
            <Heading level={3} size="h3">
              {card.title}
            </Heading>
            <p className="text-sm text-muted-foreground">{card.desc}</p>
            <TextField label="Name" value={rows[i].name} onChange={(e) => set(i, { name: e.target.value })} />
            <TextField label="Title" value={rows[i].title} onChange={(e) => set(i, { title: e.target.value })} />
            <TextField label="Email" type="email" value={rows[i].email} onChange={(e) => set(i, { email: e.target.value })} />
            <TextField label="Phone" type="tel" value={rows[i].phone} onChange={(e) => set(i, { phone: e.target.value })} />
          </div>
        ))}
      </div>
      {saved && <p className="text-sm text-muted-foreground">Kept for this session only.</p>}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Heading level={3} size="h3">
            {s.scriptTitle}
          </Heading>
          <div className="no-print">
            <CopyButton text={scriptText} label="Copy script" />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {s.script.map((line, i) => (
            <div key={i} className={`flex ${line.speaker === "You" ? "justify-start" : "justify-end"}`}>
              <div
                className={`max-w-[85%] px-4 py-3 text-sm ${line.speaker === "You" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                <div className="t-label text-xs opacity-70">{line.speaker}</div>
                <p className="mt-1">&ldquo;{line.line}&rdquo;</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 8 — Build Yours (the existing builder, unchanged)            */
/* ---------------------------------------------------------------- */

function StepBuildYours({ skippedGuide }: { skippedGuide: boolean }) {
  const [dismissed, setDismissed] = useState(false);
  return (
    <div className="space-y-6">
      {skippedGuide && !dismissed && (
        <Callout variant="info">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="measure text-sm">{C.buildYours.softGate}</p>
            <Button variant="ghost" size="sm" onClick={() => setDismissed(true)}>
              Dismiss
            </Button>
          </div>
        </Callout>
      )}
      <p className="measure font-display text-xl">{C.buildYours.bridge}</p>
      <Builder />
    </div>
  );
}

function Builder() {
  const parse = useServerFn(parseResume);
  const generate = useServerFn(buildResume);
  const [resume, setResume] = useState<ResumeData>(emptyResume());
  const [busy, setBusy] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [draft, setDraft] = useState<ResumeDraft | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [acceptedEdits, setAcceptedEdits] = useState<string[]>([]);
  const [rejectedEdits, setRejectedEdits] = useState<string[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [format, setFormat] = useState<"auto" | "chronological" | "functional" | "hybrid">("auto");
  const [targetRole, setTargetRole] = useState("");
  const refsCarried = useRef(filledReferences());

  const [workbookImport, setWorkbookImport] = useState<{ education: ResumeData["education"]; experience: string[] } | null>(null);

  useEffect(() => {
    const saved = loadResume();
    const base = saved ?? emptyResume();

    // Skills named back in Step 1 come forward into the builder.
    const named = filledSkills().map((s) => s.skill.trim());
    const skills = [...(base.skills ?? [])];
    for (const n of named) if (n && !skills.includes(n)) skills.push(n);
    const merged = { ...base, skills };
    setResume(merged);
    saveResume(merged);

    // A job saved earlier becomes the posting this resume speaks to.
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
      alert("Upload failed: " + (err as Error).message);
    } finally {
      setBusy(null);
      e.target.value = "";
    }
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

  /** References named in Step 7 ride along on the download. */
  const forDownload = output ? output + referencesBlock() : "";

  return (
    <div>
      {workbookImport && (
        <Callout variant="info" className="mb-6">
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

      {refsCarried.current.length > 0 && (
        <Callout variant="info" className="mb-6">
          <p className="text-sm">
            <span className="font-medium">{refsCarried.current.length}</span> reference
            {refsCarried.current.length === 1 ? "" : "s"} from Step 7 will be added to your download.
          </p>
        </Callout>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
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

          <div className="grid gap-3 sm:grid-cols-2">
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
          <Heading level={3} size="h3">AI Resume Output</Heading>
          {!output && !aiError && <p className="mt-2 text-sm text-muted-foreground">Fill in the form and click Generate. Your resume will appear here, ready to download.</p>}
          {aiError && <AiErrorNotice message={aiError} onRetry={() => build()} />}
          {output && (
            <>
              <div className="my-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => downloadTextAsPdf("resume.pdf", resume.name || "Resume", forDownload)}>
                  <Download className="h-4 w-4" /> PDF
                </Button>
                <EmailArtifact
                  filename="resume.pdf"
                  subject="Your Concordance resume"
                  buildPdfBase64={() => textPdfBase64(resume.name || "Resume", forDownload)}
                />
                <Button variant="outline" size="sm" onClick={() => downloadDocx("resume.doc", resume.name || "Resume", forDownload)}>
                  <Download className="h-4 w-4" /> Word
                </Button>
              </div>
              <div className="max-h-[70dvh] overflow-y-auto border border-border bg-background p-4">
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
              <p className="text-sm font-medium">Suggested changes — you decide on each one</p>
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

      {output && <CoverLetterOffer resume={resume} />}
    </div>
  );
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
      <div className="mb-2 flex items-center justify-between">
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
