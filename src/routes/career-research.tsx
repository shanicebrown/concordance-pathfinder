import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, GraduationCap, Loader2, Search, Clock, Award } from "lucide-react";
import { KnowYourRights, OtherPlacesToLook } from "@/components/KnowYourRights";
import { KioskBanner } from "@/components/KioskBanner";
import { listCareerFields, getOccupation, searchOccupations } from "@/lib/occupations.functions";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { Heading } from "@/components/ui/heading";
import { TextField } from "@/components/ui/field";
import type { FieldSummary, Occupation } from "@/server/occupations/types";

export const Route = createFileRoute("/career-research")({
  head: () => ({
    meta: [
      { title: "Career Research — Concordance" },
      {
        name: "description",
        content:
          "Look up a job and see what it is, what training it takes, and where to check current pay — using Concordance's own career workbook.",
      },
      { property: "og:title", content: "Career Research — Concordance" },
      { property: "og:description", content: "What a job is, what it requires, and where to look up what it pays." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const DEFAULT_LOCATION = "St. Louis, MO";

function Page() {
  const fieldsFn = useServerFn(listCareerFields);
  const searchFn = useServerFn(searchOccupations);
  const detailFn = useServerFn(getOccupation);

  const [fields, setFields] = useState<FieldSummary[] | null>(null);
  const [fieldsError, setFieldsError] = useState(false);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [results, setResults] = useState<Occupation[] | null>(null);
  const [searched, setSearched] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Occupation | null>(null);

  useEffect(() => {
    fieldsFn({}).then(setFields).catch(() => setFieldsError(true));
  }, [fieldsFn]);

  async function runSearch(q: string) {
    setBusy(true);
    setError(null);
    setDetail(null);
    setSearched(q);
    try {
      setResults(await searchFn({ data: { query: q, location } }));
    } catch {
      setResults(null);
      setError("We couldn't load career information just now. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function openRole(role: string) {
    setBusy(true);
    setError(null);
    try {
      const occ = await detailFn({ data: { role, location } });
      setDetail(occ);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch {
      setError("We couldn't open that job just now. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  function chooseField(f: FieldSummary) {
    setQuery(f.name);
    void runSearch(f.name);
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Week 1 — Career Exploration"
        title="Career Research"
        intro="Look up a job and see what it is, what education and training it takes, and where to check what it pays. This is research, not a job board — there's nothing to apply to here."
      />

      <KioskBanner />

      <div className="mt-8">
        <KnowYourRights />
      </div>

      {/* Search */}
      <form
        className="mt-10 grid gap-4 sm:grid-cols-[2fr_1.4fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(query);
        }}
      >
        <TextField id="cr-q" label="Job title or keyword" value={query} onChange={(e) => setQuery(e.target.value)} />
        <TextField id="cr-loc" label="City" value={location} onChange={(e) => setLocation(e.target.value)} />
        <div className="flex items-end">
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Look it up
          </Button>
        </div>
      </form>

      {/* Field chips */}
      <div className="mt-6">
        <div className="text-sm font-medium">Or pick a Concordance career field</div>
        {fieldsError && <p className="mt-2 text-sm text-muted-foreground">We couldn't load the career fields. Refresh the page to try again.</p>}
        {!fields && !fieldsError && <p className="mt-2 text-sm text-muted-foreground">Loading career fields…</p>}
        {fields && (
          <div className="mt-3 flex flex-wrap gap-2">
            {fields.map((f) => (
              <Button key={f.id} variant="outline" size="sm" onClick={() => chooseField(f)}>
                {f.name}
              </Button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <Callout variant="error" className="mt-8 text-sm">
          {error}
        </Callout>
      )}

      {/* Detail */}
      {detail && <Detail occ={detail} onOpen={openRole} />}

      {/* Results */}
      {!detail && results && results.length > 0 && (
        <div className="mt-10">
          <Heading level={2}>
            {results.length} {results.length === 1 ? "job" : "jobs"} {searched ? `matching “${searched}”` : ""}
          </Heading>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {results.map((r) => (
              <li key={`${r.fieldId}-${r.role}`}>
                <button
                  type="button"
                  onClick={() => openRole(r.role)}
                  className="h-full w-full cursor-pointer border border-border bg-card p-6 text-left hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <div className="t-label text-xs text-primary">{r.fieldName}</div>
                  <div className="t-h3 mt-1">{r.role}</div>
                  <div className="mt-2 text-sm text-muted-foreground">Training takes about {r.duration}.</div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Nothing found — never a blank page */}
      {!detail && results && results.length === 0 && (
        <Card className="mt-10">
          <Heading level={2} size="h3">We don't have detailed information on that job yet</Heading>
          <p className="mt-3 measure">
            Here are the career fields Concordance works in — pick one above to see the jobs inside it. Or look the job up
            on CareerOneStop, run by the U.S. Department of Labor.
          </p>
          <a
            href={`https://www.careeronestop.org/Toolkit/Careers/careers-search.aspx?keyword=${encodeURIComponent(searched)}&location=${encodeURIComponent(location)}`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline", size: "sm", className: "mt-4" })}
          >
            Look up “{searched}” on CareerOneStop <ExternalLink className="h-4 w-4" />
          </a>
        </Card>
      )}

      {!results && !busy && !detail && (
        <p className="mt-10 text-muted-foreground">Type a job title above, or pick a career field, to get started.</p>
      )}

      <OtherPlacesToLook />
    </PageShell>
  );
}

function Detail({ occ, onOpen }: { occ: Occupation; onOpen: (role: string) => void }) {
  return (
    <Card pad="lg" className="mt-10">
      <div className="t-label text-primary">{occ.fieldName}</div>
      <Heading level={2} className="mt-1">{occ.role}</Heading>
      <p className="measure mt-4">{occ.fieldBlurb}</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Box icon={<GraduationCap className="h-5 w-5" />} title="Required or recommended education">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {occ.education.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Box>
        <Box icon={<Award className="h-5 w-5" />} title="Certifications and training">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {occ.training.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Box>
        <Box icon={<Clock className="h-5 w-5" />} title="Typical training duration">
          <p className="text-sm">{occ.duration}</p>
        </Box>
        <Box icon={<ExternalLink className="h-5 w-5" />} title="What does this pay?">
          {occ.wage ? (
            <div className="text-sm">
              <p>
                <strong>{occ.wage.annualMedianText}</strong> a year · {occ.wage.hourlyMedianText} an hour
              </p>
              <p className="mt-1 text-muted-foreground">
                {occ.wage.location} · {occ.wage.source} · {occ.wage.asOf}
              </p>
            </div>
          ) : (
            <>
              <a
                href={occ.wageLookupUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Look up current pay for this job in your area — U.S. Department of Labor <ExternalLink className="h-4 w-4" />
              </a>
              <p className="mt-2 text-sm text-muted-foreground">
                Opens in a new tab. We don't show pay numbers here because we won't show one we can't stand behind.
              </p>
            </>
          )}
        </Box>
      </div>

      {occ.relatedRoles.length > 0 && (
        <div className="mt-8 border-t border-border pt-6">
          <Heading level={3}>Related jobs in {occ.fieldName}</Heading>
          <div className="mt-3 flex flex-wrap gap-2">
            {occ.relatedRoles.map((r) => (
              <Button key={r} variant="outline" size="sm" onClick={() => onOpen(r)}>
                {r}
              </Button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-sm text-muted-foreground">
        This comes from Concordance's own Career Exploration Workbook. Your career coach can tell you what's available right
        now in your area.
      </p>
    </Card>
  );
}

function Box({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card pad="sm" className="bg-transparent">
      <div className="flex items-center gap-2 text-primary">
        {icon}
        <h3 className="font-semibold">{title}</h3>
      </div>
      <div className="mt-3">{children}</div>
    </Card>
  );
}
