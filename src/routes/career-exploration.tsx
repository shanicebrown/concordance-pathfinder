import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Target, Compass, ListChecks, GraduationCap } from "lucide-react";
import { CoachConversationPrep } from "@/components/CoachConversationPrep";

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

const SCHEDULE = [
  { day: "Tuesday", title: "Session 1 · Defining Career & Reflection", desc: "Workbook sections 1–2. Intro to the course and your workbook.", time: "45 min" },
  { day: "Tuesday", title: "Session 2 · Goals & Building Blocks", desc: "Workbook section 3. Short and long-term goal practice.", time: "45 min" },
  { day: "Wednesday", title: "Session 3 · Strengths, Values & Pathways", desc: "Workbook section 4. Intro to the Concordance career pathways.", time: "45 min" },
  { day: "Thursday", title: "Session 4 · Choose Your Pathway", desc: "Workbook section 5. Review the pathways and commit to one.", time: "45 min" },
  { day: "Friday", title: "Session 5 · Research Your Future", desc: "Workbook sections 6–7. Online research using laptops + resume guide.", time: "45 min" },
];

function Page() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-primary font-semibold">GROW · Career Exploration Course</div>
          <h1 className="text-3xl font-bold mt-1">Your Career Exploration Week</h1>
          <p className="text-muted-foreground mt-2 max-w-3xl">
            A guided course that introduces you to the Concordance career-centered model, prepares you for Career Readiness Training, and ends with a chosen pathway and a prep sheet for your one-on-one.
          </p>
        </div>
      </div>

      <div className="mt-8 grid md:grid-cols-3 gap-4">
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
      <section className="mt-10">
        <h2 className="text-xl font-semibold flex items-center gap-2"><ListChecks className="w-5 h-5 text-primary" /> Learning Objectives</h2>
        <div className="mt-4 grid md:grid-cols-2 gap-3">
          {OBJECTIVES.map((o) => (
            <div key={o.t} className="bg-card border border-border rounded-xl p-4">
              <h3 className="font-semibold">{o.t}</h3>
              <p className="text-sm text-muted-foreground mt-2">{o.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Schedule */}
      <section className="mt-10">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Your career exploration week</h2>
          <p className="text-muted-foreground mt-1">Five 45-minute sessions across four days — the week before you start CRT.</p>
          <p className="text-sm text-muted-foreground/70 mt-1">3 hours 45 minutes total.</p>
        </div>

        <div className="mt-4 space-y-3">
          {SCHEDULE.map((s, i) => (
            <div key={s.title}>
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                  <span className="inline-flex self-start text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded">
                    {s.day}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-3">
                      <h4 className="font-medium">{s.title}</h4>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded shrink-0">{s.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
                  </div>
                </div>
              </div>

              {i === 0 && (
                <div className="py-2 pl-4 sm:pl-[5.5rem]">
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 max-w-[4rem] bg-border" />
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">Break</span>
                    <span className="h-px flex-1 max-w-[4rem] bg-border" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 bg-primary/5 border border-primary/10 rounded-xl p-4">
          <h3 className="font-semibold text-primary">Didn't get through everything in class?</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Every section of the workbook lives on this site. You can come back and work through anything your cohort didn't reach — on your own time, at your own pace.
          </p>
        </div>
      </section>

      {/* Using the Building Blocks — placeholder only.
          INPUT NEEDED: Concordance's own classroom curriculum material.
          Do not write curriculum content here. */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold">Using the Building Blocks</h2>
        <div className="mt-4 border border-dashed border-rule bg-card p-6">
          <p className="text-ink-muted">Coming soon — built from Concordance's own program material.</p>
        </div>
      </section>

      <CoachConversationPrep />

      {/* CTA */}
      <section className="mt-10 grid sm:grid-cols-2 gap-4">
        <Link to="/assessment" className="block bg-primary text-primary-foreground rounded-xl p-5 hover:opacity-95">
          <div className="font-semibold">Start Your Career Assessment →</div>
          <div className="text-sm opacity-90 mt-1">Get matched to careers and pathways now.</div>
        </Link>
        <Link to="/pathways" className="block bg-card border border-border rounded-xl p-5 hover:bg-accent">
          <div className="font-semibold text-primary">Explore Concordance Pathways →</div>
          <div className="text-sm text-muted-foreground mt-1">See the career ladders you can choose at Session 4.</div>
        </Link>
      </section>
    </div>
  );
}

function Highlight({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 text-primary">{icon}<h3 className="font-semibold text-foreground">{title}</h3></div>
      <p className="text-sm text-muted-foreground mt-2">{children}</p>
    </div>
  );
}
