import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Download, FileDown, RotateCcw } from "lucide-react";
import { SaveBanner, StatusChip } from "@/components/workbook/fields";
import {
  BuildersPage,
  CareerFieldsPage,
  DefiningBlocksPage,
  EducationExperiencePage,
  FoundationPage,
  GrowthWorkEthicPage,
  IntroPage,
  IntroducingBlocksPage,
  IsvPage,
  JobCareerPage,
  LookingForwardPage,
  RankingGoalsPage,
  ResearchWorksheetPage,
  RoutingCard,
  StoriesPage,
  YourTurnP12,
  YourTurnP13,
} from "@/components/workbook/WorkbookSections";
import { SCHEDULE, WORKBOOK_SECTIONS, type SectionId } from "@/data/curriculum";
import { answeredCount, sectionStatus, totalInputs, useWorkbook } from "@/lib/workbookStore";
import { downloadBlankWorkbookPdf, downloadWorkbookPdf, workbookPdfBase64 } from "@/lib/workbook-pdf";
import { EmailArtifact } from "@/components/EmailArtifact";
import { KioskBanner } from "@/components/KioskBanner";
import blankWorkbookAsset from "@/assets/concordance-career-exploration-workbook.pdf.asset.json";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { shellPadding, shellWidth } from "@/styles/tokens";

export const Route = createFileRoute("/workbook")({
  head: () => ({
    meta: [
      { title: "Career Exploration Workbook | Concordance" },
      {
        name: "description",
        content: "Work through the Concordance Career Exploration Workbook online — job vs. career, the building blocks, and your career research worksheet.",
      },
      { property: "og:title", content: "Career Exploration Workbook | Concordance" },
      { property: "og:description", content: "The printed workbook, page by page, with your answers saved as you go." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkbookPage,
});

type View = { kind: "landing" } | { kind: "section"; id: SectionId; page: number };

/** Official 48-page workbook PDF hosted as a Lovable Asset. */
const BLANK_WORKBOOK_URL = blankWorkbookAsset.url;

/** Serve the official static PDF; fall back to generated blank pages if it isn't uploaded yet. */
async function downloadBlankWorkbook() {
  try {
    const res = await fetch(BLANK_WORKBOOK_URL, { method: "HEAD" });
    const type = res.headers.get("content-type") || "";
    if (res.ok && type.includes("pdf")) {
      window.open(BLANK_WORKBOOK_URL, "_blank", "noopener");
      return;
    }
  } catch {
    /* fall through */
  }
  downloadBlankWorkbookPdf();
}

function WorkbookPage() {
  const wb = useWorkbook();
  const [view, setView] = useState<View>({ kind: "landing" });
  const [mode, setMode] = useState<"section" | "session">("section");

  const ctx = { data: wb.data, setText: wb.setText, update: wb.update };

  const pagesFor = useMemo(() => {
    const map: Record<SectionId, { label: string; node: React.ReactNode }[]> = {
      "01": [
        { label: "Introduction", node: <IntroPage /> },
        { label: "Success stories", node: <StoriesPage /> },
      ],
      "02": [
        { label: "A Job or a Career?", node: <JobCareerPage /> },
        { label: "Your Turn (p. 12)", node: <YourTurnP12 {...ctx} /> },
        { label: "Your Turn (p. 13)", node: <YourTurnP13 {...ctx} /> },
        { label: "Looking Toward the Future", node: <LookingForwardPage /> },
      ],
      "03": [
        { label: "We're Builders", node: <BuildersPage /> },
        { label: "Introducing the Building Blocks", node: <IntroducingBlocksPage /> },
        { label: "Defining the Building Blocks", node: <DefiningBlocksPage {...ctx} /> },
        { label: "Ranking and goals", node: <RankingGoalsPage {...ctx} /> },
        { label: "Interests, strengths, values", node: <IsvPage {...ctx} /> },
        { label: "Growth mindset and work ethic", node: <GrowthWorkEthicPage {...ctx} /> },
        { label: "Education and experience", node: <EducationExperiencePage {...ctx} /> },
        { label: "Knowing Your Foundation", node: <FoundationPage /> },
      ],
      "04": [{ label: "Quick Career Exploration Exercise", node: <Routed id="04" /> }],
      "05": [
        {
          label: "Potential Career Fields",
          node: <CareerFieldsPage onAddToWorksheet={(row) => wb.update({ research: [...wb.data.research, row] })} />,
        },
      ],
      "06": [
        { label: "Career Research Worksheet", node: <ResearchWorksheetPage {...ctx} /> },
        { label: "Choose a Career Path", node: <Routed id="06" /> },
      ],
      "07": [{ label: "Prepare to Talk with Your Career Coach", node: <Routed id="07" /> }],
    };
    return map;
  }, [wb.data, wb.setText, wb.update]);

  // Mark a section visited so read-only sections can complete.
  useEffect(() => {
    if (view.kind !== "section") return;
    if (wb.data.visited.includes(view.id)) return;
    wb.update({ visited: [...wb.data.visited, view.id] });
  }, [view, wb.data.visited]);

  const answered = answeredCount(wb.data);
  const total = totalInputs();
  const pct = Math.round((answered / total) * 100);

  return (
    <>
      <div className="border-b border-border bg-secondary">
        <div className={`${shellWidth} ${shellPadding} mx-auto py-10 md:py-16`}>
          <div className="t-label text-cta">Concordance</div>
          <Heading level={1} className="mt-3">Career Exploration Workbook</Heading>
          <div className="mt-6"><KioskBanner /></div>
          <p className="measure mt-4">
            The same workbook you use in class, page by page. Answer what you want, skip what you don't, and download it whenever you like.
          </p>

          <div className="mt-8 max-w-md">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium">Your progress</span>
              <span className="text-ink-muted">
                {answered} of {total} answered
              </span>
            </div>
            <div className="mt-2 h-2 w-full bg-background" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-2 bg-primary transition-[width] duration-150" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button disabled={answered === 0} onClick={() => downloadWorkbookPdf(wb.data)}>
              <Download className="h-4 w-4" /> Download my workbook
            </Button>
            <EmailArtifact
              filename="career-exploration-workbook.pdf"
              subject="Your Concordance career exploration workbook"
              buildPdfBase64={() => workbookPdfBase64(wb.data)}
            />
            <Button variant="outline" size="md" onClick={downloadBlankWorkbook}>
              <FileDown className="h-4 w-4" /> Download blank workbook
            </Button>
          </div>
          {answered === 0 && (
            <p className="mt-2 text-sm text-ink-muted">Answer some questions first and this will fill in with your work.</p>
          )}
        </div>
      </div>

      <div className={`${shellWidth} ${shellPadding} mx-auto py-10 md:py-16`}>
        {!wb.ready ? (
          <p className="text-ink-muted">Loading your workbook…</p>
        ) : view.kind === "landing" ? (
          <Landing
            mode={mode}
            setMode={setMode}
            data={wb.data}
            onOpen={(id) => setView({ kind: "section", id, page: 0 })}
            onReset={wb.reset}
          />
        ) : (
          <SectionView
            view={view}
            pages={pagesFor[view.id]}
            onNav={setView}
            onExit={() => setView({ kind: "landing" })}
          />
        )}
      </div>
    </>
  );
}

function Routed({ id }: { id: SectionId }) {
  const s = WORKBOOK_SECTIONS.find((x) => x.id === id)!;
  return <RoutingCard title={s.title} what={s.routesTo!.what} to={s.routesTo!.to} label={s.routesTo!.label} />;
}

function Landing({
  mode,
  setMode,
  data,
  onOpen,
  onReset,
}: {
  mode: "section" | "session";
  setMode: (m: "section" | "session") => void;
  data: ReturnType<typeof useWorkbook>["data"];
  onOpen: (id: SectionId) => void;
  onReset: () => void;
}) {
  return (
    <div>
      <SaveBanner />

      <div className="mb-8 inline-flex border border-border" role="group" aria-label="Choose how to view the workbook">
        {(["section", "session"] as const).map((m) => (
          <Button
            key={m}
            variant={mode === m ? "solid" : "ghost"}
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
          >
            {m === "section" ? "By section" : "By session"}
          </Button>
        ))}
      </div>

      {mode === "section" ? (
        <ol className="space-y-4">
          {WORKBOOK_SECTIONS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onOpen(s.id)}
                className="flex w-full cursor-pointer flex-col gap-3 border border-border bg-card p-6 text-left transition-colors duration-150 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:flex-row md:items-center"
              >
                <span aria-hidden className="font-display text-3xl text-primary md:w-16">
                  {s.id}
                </span>
                <span className="flex-1">
                  <span className="block t-h3">{s.title}</span>
                  <span className="mt-1 block text-ink-muted">{s.desc}</span>
                  <span className="mt-2 block text-sm text-ink-muted">{s.pages}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <StatusChip status={sectionStatus(data, s.id)} />
                  <ArrowRight aria-hidden className="h-5 w-5" />
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="space-y-4">
          {SCHEDULE.map((s) => (
            <Card key={s.title} asChild>
              <li>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="outline">{s.day}</Badge>
                <span className="text-sm text-ink-muted">{s.time}</span>
              </div>
              <Heading level={3} className="mt-3">{s.title}</Heading>
              <p className="mt-1 text-ink-muted">{s.desc}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.sections.map((id) => (
                  <Button key={id} variant="outline" size="sm" onClick={() => onOpen(id)}>
                    <BookOpen className="h-4 w-4" /> Section {id}
                  </Button>
                ))}
              </div>
              </li>
            </Card>
          ))}
        </ol>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-border pt-6">
        <Link to="/career-exploration" className="text-sm font-medium underline underline-offset-4">
          Back to the career exploration week
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (window.confirm("Clear every answer in your workbook on this computer? This can't be undone.")) onReset();
          }}
          className="text-ink-muted underline underline-offset-4"
        >
          <RotateCcw className="h-4 w-4" /> Start over
        </Button>
      </div>
    </div>
  );
}

function SectionView({
  view,
  pages,
  onNav,
  onExit,
}: {
  view: Extract<View, { kind: "section" }>;
  pages: { label: string; node: React.ReactNode }[];
  onNav: (v: View) => void;
  onExit: () => void;
}) {
  const section = WORKBOOK_SECTIONS.find((s) => s.id === view.id)!;
  const idx = WORKBOOK_SECTIONS.findIndex((s) => s.id === view.id);
  const page = Math.min(view.page, pages.length - 1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [view.id, view.page]);

  function prev() {
    if (page > 0) return onNav({ kind: "section", id: view.id, page: page - 1 });
    const p = WORKBOOK_SECTIONS[idx - 1];
    if (p) onNav({ kind: "section", id: p.id, page: 0 });
    else onExit();
  }
  function next() {
    if (page < pages.length - 1) return onNav({ kind: "section", id: view.id, page: page + 1 });
    const n = WORKBOOK_SECTIONS[idx + 1];
    if (n) onNav({ kind: "section", id: n.id, page: 0 });
    else onExit();
  }

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={onExit} className="px-0">
        <ArrowLeft className="h-4 w-4" /> All sections
      </Button>

      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <span aria-hidden className="font-display text-3xl text-primary">
          {section.id}
        </span>
        <Heading level={2}>{section.title}</Heading>
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        {section.pages} · Page {page + 1} of {pages.length} — {pages[page].label}
      </p>

      <div className="mt-8">
        <SaveBanner />
        {pages[page].node}
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <Button variant="outline" size="md" onClick={prev}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button onClick={next}>
          Next <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
