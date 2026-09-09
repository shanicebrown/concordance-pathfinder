import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { loadResume, type ResumeData } from "@/lib/resume-store";
import { CoverLetterOffer } from "@/components/CoverLetterOffer";
import { KioskBanner } from "@/components/KioskBanner";
import { StepFooter } from "@/components/StepFooter";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";

export const Route = createFileRoute("/cover-letter")({
  head: () => ({
    meta: [
      { title: "Cover Letter — Concordance Career Navigator" },
      {
        name: "description",
        content: "What a cover letter is for, when to send one, and how to write yours from the resume you already built.",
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
  const [resume, setResume] = useState<ResumeData | null>(null);
  useEffect(() => setResume(loadResume()), []);

  return (
    <PageShell>
      <PageHeader eyebrow="Weeks 2–4 — Career Readiness Training" title="Cover Letter" />

      <KioskBanner />

      <Card pad="lg" className="mt-10 space-y-6">
        <div>
          <Heading level={2} size="h3">
            What a cover letter actually does
          </Heading>
          <p className="measure mt-3">
            Your resume says what you have done. Your cover letter says why you want this job, at this place, and what you
            would bring to it. It is short — three or four short paragraphs on one page.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">When to send one</h3>
          <p className="measure mt-2">
            Send one whenever the application has a place for it, and whenever the posting asks for it. If the application
            has no place to attach one, don't worry about it.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">What goes in it</h3>
          <ul className="measure mt-2 list-disc space-y-1 pl-5">
            <li>The job you are applying for, in the first line.</li>
            <li>Two or three things from your resume that match what this job needs.</li>
            <li>One honest sentence about why you want this work.</li>
            <li>A closing line asking for the interview.</li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold">What to leave out</h3>
          <p className="measure mt-2">
            Don't explain your record in a cover letter. That conversation happens face to face, later, and your career
            coach will help you prepare for it.
          </p>
        </div>
      </Card>

      <div className="mt-10">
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
          <Card className="measure mt-6">
            Once you've built a resume in this session, the cover letter writer opens up right here.
          </Card>
        )}
      </div>

      <StepFooter step={6} done={false} />
    </PageShell>
  );
}
