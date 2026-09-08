import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { atsCheck } from "@/lib/ai.functions";
import { Markdown } from "@/components/Markdown";
import { AiErrorNotice } from "@/components/AiErrorNotice";
import { loadResume, type ResumeData } from "@/lib/resume-store";

export function resumeToText(r: ResumeData | null): string {
  if (!r) return "";
  const parts: string[] = [];
  if (r.name) parts.push(r.name);
  parts.push([r.email, r.phone, r.location].filter(Boolean).join(" | "));
  if (r.summary) parts.push(`SUMMARY\n${r.summary}`);
  if (r.workHistory?.length) {
    parts.push(
      "EXPERIENCE\n" +
        r.workHistory
          .map((w) => `${w.title} — ${w.employer} (${w.dates})\n${(w.bullets || []).map((b) => `- ${b}`).join("\n")}`)
          .join("\n\n"),
    );
  }
  if (r.education?.length) {
    parts.push("EDUCATION\n" + r.education.map((e) => `${e.degree} — ${e.school} (${e.dates})`).join("\n"));
  }
  if (r.skills?.length) parts.push(`SKILLS\n${r.skills.join(", ")}`);
  if (r.certifications?.length) parts.push(`CERTIFICATIONS\n${r.certifications.join(", ")}`);
  return parts.filter(Boolean).join("\n\n").trim();
}

/**
 * The single match/ATS view used everywhere. Give it a job description and
 * target role; it scores the participant's saved resume against the posting.
 */
export function AtsCheck({ jobDescription, targetRole }: { jobDescription: string; targetRole: string }) {
  const run = useServerFn(atsCheck);
  const [report, setReport] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    const resumeText = resumeToText(loadResume());
    if (!resumeText) {
      setError("Build or upload your resume on the Resume tab first, then come back and check your match.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await run({ data: { resumeText, jobDescription, targetRole } });
      setReport(res.report);
    } catch {
      setError("That check didn't finish. Nothing was lost — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm font-medium disabled:opacity-50"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {busy ? "Checking your match…" : report ? "Check again" : "Check my match"}
      </button>
      {error && <AiErrorNotice message={error} onRetry={error.includes("didn't finish") ? go : undefined} />}
      {report && (
        <div className="mt-4 border border-border bg-secondary p-4">
          <Markdown>{report}</Markdown>
        </div>
      )}
    </div>
  );
}
