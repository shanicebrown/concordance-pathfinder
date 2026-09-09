import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateCoachQuestions } from "@/lib/ai.functions";
import { loadAssessment } from "@/lib/resume-store";
import { loadPrep, savePrep, type CoachPrep } from "@/lib/prep-store";
import { Download, Loader2, Printer } from "lucide-react";
import { downloadTextAsPdf, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { getCoachQuestions } from "@/lib/workbookStore";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { Heading } from "@/components/ui/heading";
import { TextAreaField, TextField } from "@/components/ui/field";

const BLANK: CoachPrep = {
  career: "",
  why: "",
  have: "",
  gaps: "",
  questions: [],
  wantToLeaveWith: "",
  updatedAt: "",
};

export function CoachConversationPrep() {
  const run = useServerFn(generateCoachQuestions);
  const [p, setP] = useState<CoachPrep>(BLANK);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  const [fromWorkbook, setFromWorkbook] = useState<string[]>([]);

  useEffect(() => {
    // Questions the participant wrote on workbook p. 13 — theirs, not the AI's.
    const raw = getCoachQuestions();
    if (raw.trim()) setFromWorkbook(raw.split("\n").map((q) => q.trim()).filter(Boolean));

    const saved = loadPrep();
    if (saved) {
      setP({ ...BLANK, ...saved });
      setReady(!!saved.questions?.length);
    }
  }, []);

  function set<K extends keyof CoachPrep>(k: K, v: CoachPrep[K]) {
    const next = { ...p, [k]: v, updatedAt: new Date().toISOString() };
    setP(next);
    savePrep(next);
  }

  async function build() {
    setBusy(true);
    try {
      const { questions } = await run({
        data: {
          career: p.career,
          why: p.why,
          have: p.have,
          gaps: p.gaps,
          assessment: loadAssessment() ?? undefined,
        },
      });
      const next = { ...p, questions, updatedAt: new Date().toISOString() };
      setP(next);
      savePrep(next);
      setReady(true);
    } finally {
      setBusy(false);
    }
  }

  function sheetText() {
    return [
      "COACH CONVERSATION PREP",
      "",
      `The career I'm exploring: ${p.career}`,
      `Why this one: ${p.why}`,
      `What I already have: ${p.have}`,
      `What I don't have yet: ${p.gaps}`,
      "",
      "Questions for my coach:",
      ...p.questions.map((q, i) => `  ${i + 1}. ${q}`),
      "",
      `What I want to leave this meeting with: ${p.wantToLeaveWith}`,
    ].join("\n");
  }

  return (
    <section className="mt-16">
      <div className="t-label text-xs text-primary">Finish here</div>
      <Heading level={2} className="mt-1">
        Prepare for your one-on-one
      </Heading>
      <p className="measure mt-3 border-l-2 border-primary pl-4 text-ink-muted">
        This is not the finish line. Bring this to your one-on-one — it is the starting point for that conversation.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <TextField
            label="The career I'm exploring"
            value={p.career}
            onChange={(e) => set("career", e.target.value)}
            placeholder="e.g., Forklift operator at a distribution center"
          />
          <TextAreaField label="Why this one" value={p.why} onChange={(e) => set("why", e.target.value)} placeholder="What drew you to it?" />
          <TextAreaField
            label="What I already have"
            value={p.have}
            onChange={(e) => set("have", e.target.value)}
            placeholder="Experience, skills, certifications that transfer."
          />
          <TextAreaField
            label="What I don't have yet"
            value={p.gaps}
            onChange={(e) => set("gaps", e.target.value)}
            placeholder="Training, certification, license, hours."
          />
          <TextField
            label="What I want to leave this meeting with"
            value={p.wantToLeaveWith}
            onChange={(e) => set("wantToLeaveWith", e.target.value)}
            placeholder="One line, in your words."
          />
          {fromWorkbook.length > 0 && (
            <Callout variant="info">
              <p className="text-sm font-medium">Questions you already wrote in your workbook (p. 13)</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {fromWorkbook.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  const add = fromWorkbook.filter((q) => !p.questions.includes(q));
                  set("questions", [...add, ...p.questions]);
                  setFromWorkbook([]);
                }}
              >
                Add them to my prep sheet
              </Button>
            </Callout>
          )}

          <Button onClick={build} disabled={busy || !p.career.trim()}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? "Writing your questions…" : ready ? "Redo my questions" : "Build my prep sheet"}
          </Button>
          <p className="text-sm text-ink-muted">
            Nothing here is saved. Download your prep sheet or email it to yourself before you leave this computer.
          </p>
        </Card>

        <Card id="prep-sheet">
          <div className="no-print mb-4 flex flex-wrap justify-end gap-2">
            <Button variant="solid" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadTextAsPdf("coach-prep.pdf", "Coach Conversation Prep", sheetText())}
            >
              <Download className="h-4 w-4" /> Download PDF
            </Button>
            <EmailArtifact
              filename="coach-prep.pdf"
              subject="Your Concordance coach conversation prep sheet"
              buildPdfBase64={() => textPdfBase64("Coach Conversation Prep", sheetText())}
            />
          </div>

          <Heading level={3} size="h2">
            Coach Conversation Prep
          </Heading>
          <p className="mt-1 text-sm text-ink-muted">
            Bring this to your one-on-one. It is the starting point for that conversation.
          </p>

          <Block title="The career I'm exploring" body={p.career} />
          <Block title="Why this one" body={p.why} />
          <Block title="What I already have" body={p.have} />
          <Block title="What I don't have yet" body={p.gaps} />

          <h4 className="mt-5 text-xs font-semibold uppercase tracking-wider text-ink-muted">Questions for my coach</h4>
          {p.questions.length ? (
            <ol className="mt-1 list-decimal space-y-2 pl-5">
              {p.questions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          ) : (
            <p className="mt-1 text-ink-muted">— fill in the form and build your prep sheet —</p>
          )}

          <Block title="What I want to leave this meeting with" body={p.wantToLeaveWith} />
        </Card>
      </div>
    </section>
  );
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-5">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{title}</h4>
      <p className="mt-1 whitespace-pre-line">{body || "—"}</p>
    </div>
  );
}
