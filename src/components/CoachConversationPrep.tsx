import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateCoachQuestions } from "@/lib/ai.functions";
import { loadAssessment } from "@/lib/resume-store";
import { loadPrep, savePrep, type CoachPrep } from "@/lib/prep-store";
import { Download, Loader2, Printer } from "lucide-react";
import { downloadTextAsPdf, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { getCoachQuestions } from "@/lib/workbookStore";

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
      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">Finish here</div>
      <h2 className="mt-1 font-display text-3xl">Prepare for your one-on-one</h2>
      <p className="mt-3 max-w-[68ch] border-l-2 border-primary pl-4 text-ink-muted">
        This is not the finish line. Bring this to your one-on-one — it is the starting point for that conversation.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 border border-border bg-card p-5">
          <Field label="The career I'm exploring" v={p.career} on={(v) => set("career", v)} ph="e.g., Forklift operator at a distribution center" />
          <Area label="Why this one" v={p.why} on={(v) => set("why", v)} ph="What drew you to it?" />
          <Area label="What I already have" v={p.have} on={(v) => set("have", v)} ph="Experience, skills, certifications that transfer." />
          <Area label="What I don't have yet" v={p.gaps} on={(v) => set("gaps", v)} ph="Training, certification, license, hours." />
          <Field
            label="What I want to leave this meeting with"
            v={p.wantToLeaveWith}
            on={(v) => set("wantToLeaveWith", v)}
            ph="One line, in your words."
          />
          {fromWorkbook.length > 0 && (
            <div className="border-l-4 border-primary bg-secondary p-4">
              <p className="text-sm font-medium">Questions you already wrote in your workbook (p. 13)</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {fromWorkbook.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  const add = fromWorkbook.filter((q) => !p.questions.includes(q));
                  set("questions", [...add, ...p.questions]);
                  setFromWorkbook([]);
                }}
                className="mt-3 inline-flex min-h-[44px] items-center border border-border bg-background px-4 text-sm font-medium"
              >
                Add them to my prep sheet
              </button>
            </div>
          )}

          <button onClick={build} disabled={busy || !p.career.trim()} className="inline-flex items-center gap-2 bg-cta disabled:opacity-50">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {busy ? "Writing your questions…" : ready ? "Redo my questions" : "Build my prep sheet"}
          </button>
          <p className="text-xs text-ink-muted">
            Nothing here is saved. Download your prep sheet or email it to yourself before you leave this computer.
          </p>
        </div>

        <div id="prep-sheet" className="border border-border bg-card p-6">
          <div className="no-print mb-4 flex flex-wrap justify-end gap-2">
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-sm text-primary-foreground">
              <Printer className="h-4 w-4" /> Print
            </button>
            <button
              onClick={() => downloadTextAsPdf("coach-prep.pdf", "Coach Conversation Prep", sheetText())}
              className="inline-flex items-center gap-2 border border-border px-3 py-2 text-sm"
            >
              <Download className="h-4 w-4" /> Download PDF
            </button>
            <EmailArtifact
              filename="coach-prep.pdf"
              subject="Your Concordance coach conversation prep sheet"
              buildPdfBase64={() => textPdfBase64("Coach Conversation Prep", sheetText())}
            />
          </div>

          <h2 className="font-display text-2xl">Coach Conversation Prep</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Bring this to your one-on-one. It is the starting point for that conversation.
          </p>

          <Block title="The career I'm exploring" body={p.career} />
          <Block title="Why this one" body={p.why} />
          <Block title="What I already have" body={p.have} />
          <Block title="What I don't have yet" body={p.gaps} />

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Questions for my coach</h3>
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
        </div>
      </div>
    </section>
  );
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-5">
      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">{title}</h3>
      <p className="mt-1 whitespace-pre-line">{body || "—"}</p>
    </div>
  );
}

const inp = "w-full border border-input bg-background px-3 py-2 text-sm";

function Field({ label, v, on, ph }: { label: string; v: string; on: (v: string) => void; ph?: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input className={inp} value={v} onChange={(e) => on(e.target.value)} placeholder={ph} />
    </div>
  );
}
function Area({ label, v, on, ph }: { label: string; v: string; on: (v: string) => void; ph?: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <textarea rows={3} className={inp} value={v} onChange={(e) => on(e.target.value)} placeholder={ph} />
    </div>
  );
}
