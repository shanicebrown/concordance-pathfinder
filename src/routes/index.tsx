import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, FileText, Mic, BookOpen, Target, Upload } from "lucide-react";
import heroImage from "@/assets/hero-workshop.jpg";
import { WindingPath } from "@/components/WindingPath";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Concordance Career Navigator AI" },
      { name: "description", content: "Career exploration, resumes, cover letters, and interview practice — the Concordance Career Navigator." },
      { property: "og:title", content: "Concordance Career Navigator AI" },
      { property: "og:description", content: "Career exploration, resumes, cover letters, and interview practice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  { to: "/career-exploration", icon: ClipboardList, title: "Career Exploration", desc: "Five 45-minute sessions in one week — what a career is and what fits you." },
  { to: "/career-research", icon: BookOpen, title: "Career Research", desc: "Look up a job: what it is, what training it takes, where to check the pay." },
  { to: "/resume", icon: FileText, title: "Resume", desc: "Learn how a resume works, then build yours using the APR method." },
  { to: "/mock-interview", icon: Mic, title: "Mock Interview Practice", desc: "Practice out loud and get honest coaching, with a final scorecard." },
  { to: "/action-plan", icon: Target, title: "Career Action Plan", desc: "A 30/60/90-day plan to keep you moving forward." },
] as const;

function Home() {
  return (
    <div>
      {/* Split hero: green panel + documentary photograph, hard seam */}
      <section className="grid lg:grid-cols-[45fr_55fr]">
        <div className="bg-brand-grad text-primary-foreground px-6 sm:px-10 py-16 lg:py-24 flex items-center">
          <div>
            <div className="t-label text-primary-foreground/80">Healing · Equity · Hope</div>
            <h1 className="t-display mt-6">Your Career Journey Starts Here</h1>
            <p className="t-body-lg mt-6 measure text-primary-foreground/90">
              Explore careers, research what a job really takes, build your resume and cover letter, and practice
              interviewing out loud.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/assessment" className={buttonVariants()}>Start My Action Plan</Link>
              <Link to="/resume" className={buttonVariants({ variant: "invert" })}>
                <Upload className="h-4 w-4" /> Upload Existing Resume
              </Link>
            </div>
          </div>
        </div>
        <img
          src={heroImage}
          alt="Two adults measuring a board together at a workbench in a training workshop"
          width={1200}
          height={1200}
          className="w-full h-64 sm:h-96 lg:h-full object-cover"
        />
      </section>

      <section className="max-w-shell mx-auto px-6 section-rhythm">
        <Heading level={2}>Where to begin</Heading>
        <p className="text-muted-foreground mt-4 measure">
          Here's the whole road, in the order the program runs. Nothing is locked — start wherever you are. Hover a stop
          to see what happens there.
        </p>
        <hr className="border-0 border-t border-border mt-6 mb-10" />
        <WindingPath />
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <Card key={f.to} variant="interactive" pad="lg" asChild>
              <Link to={f.to}>
                <div className="grid h-12 w-12 place-items-center bg-secondary text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <div className="t-h3 mt-6">{f.title}</div>
                <div className="mt-4 text-muted-foreground">{f.desc}</div>
              </Link>
            </Card>
          ))}
        </div>
      </section>


      <section className="max-w-shell mx-auto px-6 pb-24">
        <hr className="border-0 border-t border-border" />
        <div className="mt-10 grid md:grid-cols-[auto_1fr] gap-10 items-start">
          <div className="t-stat">8</div>
          <p className="t-body-lg measure text-foreground">
            Eight stops — career exploration through action plan — each one building on the last, so nothing you write
            has to be written twice.
          </p>
        </div>
      </section>

      <section className="max-w-shell mx-auto px-6 pb-24">
        <Card pad="lg" className="flex flex-col justify-between gap-10 sm:flex-row sm:items-center">
          <div>
            <Heading level={2}>Talk to your Career Coach anytime</Heading>
            <p className="text-muted-foreground mt-4 measure">
              A trauma-informed AI coach trained on reentry, apprenticeships, and second chance hiring. Available on every page.
            </p>
          </div>
          <Link to="/action-plan" className={buttonVariants({ className: "shrink-0" })}>Create My Action Plan</Link>
        </Card>
      </section>
    </div>
  );
}
