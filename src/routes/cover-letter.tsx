import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { loadResume, type ResumeData } from "@/lib/resume-store";
import { CoverLetterOffer } from "@/components/CoverLetterOffer";
import { KioskBanner } from "@/components/KioskBanner";
import { StepFooter } from "@/components/StepFooter";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Card } from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COVER_LETTER_CURRICULUM as C, COVER_LETTER_STEPS } from "@/data/curriculum";
import { StepIndicator } from "@/components/curriculum/StepIndicator";
import { StepSection } from "@/components/curriculum/StepSection";
import { CopyButton } from "@/components/curriculum/CopyButton";

export const Route = createFileRoute("/cover-letter")({
  head: () => ({
    meta: [
      { title: "Cover Letter — Concordance Career Navigator" },
      {
        name: "description",
        content: "What a cover letter is for, what goes in it, and how to write yours from the resume you already built.",
      },
      { property: "og:title", content: "Cover Letter — Concordance" },
      { property: "og:description", content: "The letter says why you. The resume says what you've done." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const [open, setOpen] = useState(COVER_LETTER_STEPS[0].id);
  const [visited, setVisited] = useState<string[]>([COVER_LETTER_STEPS[0].id]);

  function goTo(id: string) {
    setOpen(id);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  const guideIds = COVER_LETTER_STEPS.slice(0, 3).map((s) => s.id);
  const skippedGuide = guideIds.some((id) => !visited.includes(id));

  const body: Record<string, React.ReactNode> = {
    "what-it-is": <StepWhatItIs />,
    "what-goes-in-it": <StepWhatGoesInIt />,
    example: <StepExample />,
    "write-yours": <StepWriteYours skippedGuide={skippedGuide} />,
  };

  const titles: Record<string, string> = {
    "what-it-is": C.whatItIs.title,
    "what-goes-in-it": C.whatGoesInIt.title,
    example: C.example.title,
    "write-yours": C.writeYours.title,
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Weeks 2–4 — Career Readiness Training"
        title="Cover Letter"
        intro="Learn the shape of a letter first. The writer is at the end of the guide."
      />
      <KioskBanner />

      <StepIndicator steps={COVER_LETTER_STEPS} activeId={open} visited={visited} onSelect={goTo} />

      <div className="mt-6 space-y-4">
        {COVER_LETTER_STEPS.map((s, i) => (
          <StepSection
            key={s.id}
            id={s.id}
            index={i + 1}
            total={COVER_LETTER_STEPS.length}
            title={titles[s.id]}
            open={open === s.id}
            onToggle={() => (open === s.id ? setOpen("") : goTo(s.id))}
            onNext={
              i < COVER_LETTER_STEPS.length - 1 ? () => goTo(COVER_LETTER_STEPS[i + 1].id) : undefined
            }
          >
            {body[s.id]}
          </StepSection>
        ))}
      </div>

      <StepFooter step={6} done={false} />
    </PageShell>
  );
}

function StepWhatItIs() {
  return (
    <ul className="measure list-disc space-y-2 pl-5">
      {C.whatItIs.points.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- */
/* Step 2 — the shape of the letter                                  */
/* ---------------------------------------------------------------- */

function StepWhatGoesInIt() {
  const s = C.whatGoesInIt;
  return (
    <div className="mx-auto max-w-2xl border border-border bg-background">
      <LetterPart label={s.topBlock.label}>
        {s.topBlock.lines.map((l) => (
          <p key={l} className="text-sm">
            {l}
          </p>
        ))}
      </LetterPart>

      <LetterPart label={s.greeting.label}>
        <p className="text-sm text-muted-foreground">{s.greeting.note}</p>
        <ul className="mt-2 space-y-1">
          {s.greeting.options.map((o) => (
            <li key={o} className="text-sm">
              {o}
            </li>
          ))}
        </ul>
      </LetterPart>

      {s.paragraphs.map((p) => (
        <LetterPart key={p.label} label={p.label}>
          <p className="font-display text-2xl tracking-wide text-cta">{p.headline}</p>
          <div className="mt-2 space-y-1">
            {p.lines.map((l) => (
              <p key={l} className="measure text-sm">
                {l}
              </p>
            ))}
          </div>
        </LetterPart>
      ))}

      <LetterPart label={s.signOff.label} last>
        <p className="text-sm text-muted-foreground">{s.signOff.note}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {s.signOff.options.map((o) => (
            <li key={o} className="border border-border px-3 py-1 text-sm">
              {o}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">{s.signOff.after}</p>
      </LetterPart>
    </div>
  );
}

function LetterPart({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={`grid gap-3 p-5 sm:grid-cols-[7rem_1fr] ${last ? "" : "border-b border-border"}`}>
      <div className="t-label text-xs text-primary">{label}</div>
      <div>{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 3 — fill-in-the-blank example                                */
/* ---------------------------------------------------------------- */

function StepExample() {
  const s = C.example;
  const parts = s.body as readonly (string | { blank: string })[];
  const blanks = parts.filter((p): p is { blank: string } => typeof p !== "string");
  const [values, setValues] = useState<Record<string, string>>({});

  const plainText = [
    s.greeting,
    "",
    parts
      .map((p) => (typeof p === "string" ? p : values[p.blank]?.trim() || `_____`))
      .join(""),
    "",
    ...s.closing,
  ].join("\n");

  return (
    <div className="space-y-6">
      <div className="border border-border bg-background p-6">
        <p className="measure">{s.greeting}</p>
        <p className="measure mt-4 leading-loose">
          {parts.map((part, i) =>
            typeof part === "string" ? (
              <span key={i}>{part}</span>
            ) : (
              <span key={i} className="inline-block align-baseline">
                <label className="sr-only" htmlFor={`blank-${i}`}>
                  {part.blank}
                </label>
                <Input
                  id={`blank-${i}`}
                  value={values[part.blank] ?? ""}
                  placeholder={part.blank}
                  onChange={(e) => setValues((v) => ({ ...v, [part.blank]: e.target.value }))}
                  className="h-9 w-44 px-2 text-sm"
                />
              </span>
            ),
          )}
        </p>
        <div className="mt-4 space-y-1">
          {s.closing.map((l) => (
            <p key={l} className="text-sm">
              {l}
            </p>
          ))}
        </div>
        <div className="no-print mt-4 flex flex-wrap gap-2">
          <CopyButton text={plainText} label="Copy this letter" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setValues({})}
            disabled={blanks.every((b) => !values[b.blank])}
          >
            Clear the blanks
          </Button>
        </div>
      </div>

      <Callout variant="info">
        <p className="font-medium">{s.note.title}</p>
        {s.note.lines.map((l) => (
          <p key={l} className="measure mt-1 text-sm">
            {l}
          </p>
        ))}
      </Callout>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Step 4 — the existing generator                                   */
/* ---------------------------------------------------------------- */

function StepWriteYours({ skippedGuide }: { skippedGuide: boolean }) {
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => setResume(loadResume()), []);

  return (
    <div className="space-y-6">
      {skippedGuide && !dismissed && (
        <Callout variant="info">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="measure text-sm">{C.writeYours.softGate}</p>
            <Button variant="ghost" size="sm" onClick={() => setDismissed(true)}>
              Dismiss
            </Button>
          </div>
        </Callout>
      )}

      <p className="measure text-muted-foreground">
        Build your resume first — the letter is written from it.{" "}
        <Link to="/resume" className="text-primary underline">
          Go to the Resume page
        </Link>
        .
      </p>

      {resume ? (
        <CoverLetterOffer resume={resume} />
      ) : (
        <Card className="measure">
          Once you've built a resume in this session, the cover letter writer opens up right here.
        </Card>
      )}

      <Heading level={3} size="h3" className="sr-only">
        Cover letter writer
      </Heading>
    </div>
  );
}
