import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { buildCoverLetter } from "@/lib/concordance-ai.functions";
import type { CoverLetterDraft } from "@/lib/ai-schemas";
import { sessionId } from "@/lib/ai-session";
import { AiErrorNotice } from "@/components/AiErrorNotice";
import type { ResumeData } from "@/lib/resume-store";
import { loadJobTarget, loadLetterDraft, saveLetterDraft, type JobTarget } from "@/lib/prep-store";
import { downloadDocx, downloadTextAsPdf, textPdfBase64 } from "@/lib/pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { Heading } from "@/components/ui/heading";
import { Textarea } from "@/components/ui/textarea";

/**
 * Offered, never auto-fired. Nothing is generated without an explicit click,
 * and the participant stays on the resume page — they may not be done here.
 */
export function CoverLetterOffer({ resume }: { resume: ResumeData }) {
  const run = useServerFn(buildCoverLetter);
  const [target, setTarget] = useState<JobTarget | null>(null);
  const [letter, setLetter] = useState<string | null>(null);
  const [extras, setExtras] = useState<CoverLetterDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTarget(loadJobTarget());
    setLetter(loadLetterDraft());
  }, []);

  async function go() {
    setBusy(true);
    setError(null);
    try {
      const res = await run({
        data: {
          sessionId: sessionId(),
          resume,
          jobTitle: target?.jobTitle || "",
          employer: target?.employer || "",
          jobDescription: target?.jobDescription || "",
          interests: [],
          strengths: resume.skills || [],
          values: resume.summary ? [resume.summary] : [],
        },
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setExtras(res.data);
      setLetter(res.data.letter);
      saveLetterDraft(res.data.letter);
    } catch {
      setError("Something interrupted this. Your resume is safe — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-8">
      <Heading level={2} size="h3">
        Want a cover letter to go with this?
      </Heading>
      <p className="measure mt-2 text-sm text-ink-muted">
        It will be written from the resume above — your actual roles, skills and wording. You stay on this page, and
        nothing is generated until you click.
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        {target?.jobTitle
          ? `Using the posting you saved: ${target.jobTitle}${target.employer ? ` at ${target.employer}` : ""}.`
          : "No saved job posting found, so this will be a general-purpose letter you can tailor later."}
      </p>

      <Button onClick={go} disabled={busy} className="mt-4">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {busy ? "Writing your draft…" : letter ? "Regenerate cover letter" : "Yes, write my cover letter"}
      </Button>

      {error && <AiErrorNotice message={error} onRetry={go} />}

      {letter && (
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-ink-muted">This is a draft — edit it freely. Changes save as you type.</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadTextAsPdf("cover-letter.pdf", resume.name || "Cover Letter", letter)}
              >
                <Download className="h-4 w-4" /> PDF
              </Button>
              <EmailArtifact
                filename="cover-letter.pdf"
                subject="Your Concordance cover letter"
                buildPdfBase64={() => textPdfBase64(resume.name || "Cover Letter", letter)}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadDocx("cover-letter.doc", resume.name || "Cover Letter", letter)}
              >
                <Download className="h-4 w-4" /> Word
              </Button>
            </div>
          </div>
          <Textarea
            aria-label="Your cover letter draft"
            rows={18}
            value={letter}
            onChange={(e) => {
              setLetter(e.target.value);
              saveLetterDraft(e.target.value);
            }}
          />

          {extras && extras.personalizeBeforeSending.length > 0 && (
            <Callout variant="info" className="mt-4 text-sm">
              <p className="font-medium">Personalize these before you send it</p>
              <ul className="mt-2 space-y-1">
                {extras.personalizeBeforeSending.map((p, i) => (
                  <li key={i}>• {p}</li>
                ))}
              </ul>
            </Callout>
          )}

          {extras && extras.gaps.length > 0 && (
            <div className="mt-3 text-sm text-ink-muted">
              <p className="font-medium">Left out because you haven't entered it yet:</p>
              <ul className="mt-1 space-y-1">
                {extras.gaps.map((g, i) => (
                  <li key={i}>• {g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
