import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateCoverLetter } from "@/lib/ai.functions";
import type { ResumeData } from "@/lib/resume-store";
import { loadJobTarget, loadLetterDraft, saveLetterDraft, type JobTarget } from "@/lib/prep-store";
import { downloadDocx, downloadTextAsPdf } from "@/lib/pdf";
import { Download, Loader2 } from "lucide-react";

/**
 * Offered, never auto-fired. Nothing is generated without an explicit click,
 * and the participant stays on the resume page — they may not be done here.
 */
export function CoverLetterOffer({ resume }: { resume: ResumeData }) {
  const run = useServerFn(generateCoverLetter);
  const [target, setTarget] = useState<JobTarget | null>(null);
  const [letter, setLetter] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTarget(loadJobTarget());
    setLetter(loadLetterDraft());
  }, []);

  async function go() {
    setBusy(true);
    try {
      const { letter } = await run({
        data: {
          resume,
          jobTitle: target?.jobTitle || "General application",
          employer: target?.employer || "General — no specific employer",
          jobDescription: target?.jobDescription || undefined,
          style: "reentry-friendly",
        },
      });
      setLetter(letter);
      saveLetterDraft(letter);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 border border-border bg-card p-5">
      <h2 className="font-display text-2xl">Want a cover letter to go with this?</h2>
      <p className="mt-2 max-w-[68ch] text-sm text-ink-muted">
        It will be written from the resume above — your actual roles, skills and wording. You stay on this page, and
        nothing is generated until you click.
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        {target?.jobTitle
          ? `Using the posting you saved in Job Match: ${target.jobTitle}${target.employer ? ` at ${target.employer}` : ""}.`
          : "No saved job posting found, so this will be a general-purpose letter you can tailor later."}
      </p>

      <button onClick={go} disabled={busy} className="mt-4 inline-flex items-center gap-2 bg-cta disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {busy ? "Writing your draft…" : letter ? "Regenerate cover letter" : "Yes, write my cover letter"}
      </button>

      {letter && (
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-ink-muted">This is a draft — edit it freely. Changes save as you type.</p>
            <div className="flex gap-2">
              <button onClick={() => downloadTextAsPdf("cover-letter.pdf", resume.name || "Cover Letter", letter)} className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-sm text-primary-foreground">
                <Download className="h-4 w-4" /> PDF
              </button>
              <button onClick={() => downloadDocx("cover-letter.doc", resume.name || "Cover Letter", letter)} className="inline-flex items-center gap-2 bg-primary px-3 py-2 text-sm text-primary-foreground">
                <Download className="h-4 w-4" /> Word
              </button>
            </div>
          </div>
          <textarea
            rows={18}
            className="w-full border border-input bg-background p-3 text-sm"
            value={letter}
            onChange={(e) => {
              setLetter(e.target.value);
              saveLetterDraft(e.target.value);
            }}
          />
        </div>
      )}
    </section>
  );
}
