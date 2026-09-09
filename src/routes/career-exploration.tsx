import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Target, Compass, ListChecks, GraduationCap } from "lucide-react";
import { SCHEDULE } from "@/data/curriculum";
import { PageHeader, PageSection, PageShell } from "@/components/ui/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";

export const Route = createFileRoute("/career-exploration")({
  head: () => ({
    meta: [
      { title: "Career Exploration Course — Concordance" },
      { name: "description", content: "A five-session career exploration course to discover your strengths, set career goals, and choose your Concordance pathway." },
    ],
  }),
  component: Page,
});

const OBJECTIVES = [
  { t: "Defining Career", d: "Learn the difference between a job and a career. Study real participant success stories." },
  { t: "Career Reflection", d: "Self-examine your job & career aspirations and your education and work preferences." },
  { t: "Financial, Lifestyle & Job Assessment", d: "Understand your personal needs and priorities." },
  { t: "Goal Setting Practice", d: "Build both short-term and long-term goals you can actually hit." },
  { t: "Career Building Blocks", d: "Growth mindset, inventory of interests, strengths & values, and work ethic." },
  { t: "Career Exploration", d: "Career mapping exercise, choosing a Concordance pathway, and networking skills." },
  { t: "Career Research", d: "Explore careers, compare short vs. long-term job preferences, and build a plan." },
];

function Page() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="GROW · Career Exploration Course"
        title="Your Career Exploration Week"
        intro="A guided course that introduces you to the Concordance career-centered model, prepares you for Career Readiness Training, and ends with a chosen pathway and a prep sheet for your one-on-one."
      >
        <div className="mt-6 grid h-12 w-12 place-items-center bg-primary/10 text-primary">
          <GraduationCap className="h-6 w-6" />
        </div>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3">
        <Highlight icon={<BookOpen className="w-5 h-5" />} title="The Workbook">
          Each site uses the GROW Career Exploration workbook. You'll complete it section-by-section with your Career Coach.
        </Highlight>
        <Highlight icon={<Target className="w-5 h-5" />} title="The Outcome">
          Finish the course with a chosen pathway, written goals, and a prep sheet to bring to your next one-on-one.
        </Highlight>
        <Highlight icon={<Compass className="w-5 h-5" />} title="The Support">
          Your Career Coach facilitates each session and follows up 1-on-1 if you miss a class or need extra help.
        </Highlight>
      </div>

      {/* Learning Objectives */}
      <PageSection>
        <Heading level={2} className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-primary" /> Learning Objectives
        </Heading>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {OBJECTIVES.map((o) => (
            <Card key={o.t} pad="sm">
              <h3 className="font-semibold">{o.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{o.d}</p>
            </Card>
          ))}
        </div>
      </PageSection>

      {/* Schedule */}
      <PageSection>
        <div className="mb-6">
          <Heading level={2}>Your career exploration week</Heading>
          <p className="mt-2 text-muted-foreground">Five 45-minute sessions across four days — the week before you start CRT.</p>
          <p className="mt-1 text-sm text-muted-foreground">3 hours 45 minutes total.</p>
        </div>

        <div className="mt-4 space-y-3">
          {SCHEDULE.map((s, i) => (
            <div key={s.title}>
              <Card pad="sm">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                  <Badge className="self-start">{s.day}</Badge>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-3">
                      <h3 className="font-medium">{s.title}</h3>
                      <Badge variant="subtle" className="shrink-0">{s.time}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              </Card>

              {i === 0 && (
                <div className="py-2 pl-4 sm:pl-22">
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 max-w-16 bg-border" />
                    <span className="t-label text-xs text-muted-foreground">Break</span>
                    <span className="h-px flex-1 max-w-16 bg-border" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <Callout variant="info" className="mt-6">
          <h3 className="font-semibold text-primary">Didn't get through everything in class?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Every section of the workbook lives on this site. You can come back and work through anything your cohort didn't reach — on your own time, at your own pace.
          </p>
          <Link to="/workbook" className={buttonVariants({ className: "mt-4" })}>
            Open the digital workbook
          </Link>
        </Callout>
      </PageSection>

      {/* Using the Building Blocks — placeholder only.
          INPUT NEEDED: Concordance's own classroom curriculum material.
          Do not write curriculum content here. */}
      <PageSection title="Using the Building Blocks">
        <Card className="border-dashed">
          <p className="text-ink-muted">Coming soon — built from Concordance's own program material.</p>
        </Card>
      </PageSection>

      <Card className="mt-16">
        <Heading level={2} size="h3">Next: prepare for your one-on-one</Heading>
        <p className="measure mt-3">
          Write down the career you're exploring and the questions you want to ask, then bring it to your coach.
        </p>
        <Link to="/prep" className={buttonVariants({ className: "mt-4" })}>
          Go to 1:1 Prep
        </Link>
      </Card>

      {/* CTA */}
      <section className="mt-12 grid gap-4 sm:grid-cols-2">
        <Link to="/assessment" className="block border border-primary bg-brand-grad p-6 text-primary-foreground hover:opacity-95">
          <div className="font-semibold">Start Your Career Assessment →</div>
          <div className="mt-1 text-sm opacity-90">Get matched to careers and pathways now.</div>
        </Link>
        <Link to="/resources" className="block border border-border bg-card p-6 hover:border-primary">
          <div className="font-semibold text-primary">Explore Employers & Resources →</div>
          <div className="mt-1 text-sm text-muted-foreground">See the career ladders you can choose at Session 4.</div>
        </Link>
      </section>
    </PageShell>
  );
}

function Highlight({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="flex items-center gap-2 text-primary">
        {icon}
        <h3 className="font-semibold text-foreground">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{children}</p>
    </Card>
  );
}
