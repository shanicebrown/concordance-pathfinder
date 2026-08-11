import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, FileText, Mail, Search, Mic, Map, BookOpen, Target, Upload } from "lucide-react";
import heroImage from "@/assets/hero-workshop.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Concordance Career Navigator AI" },
      { name: "description", content: "Your career journey starts here. AI-powered resumes, interviews, and fair-chance opportunities." },
      { property: "og:title", content: "Concordance Career Navigator AI" },
      { property: "og:description", content: "Resumes, cover letters, interview practice, and fair-chance opportunities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  { to: "/assessment", icon: ClipboardList, title: "Career Assessment", desc: "Discover careers that fit your strengths, interests, and goals." },
  { to: "/resume", icon: FileText, title: "Resume Builder", desc: "Upload or build a powerful, ATS-ready resume using the APR method." },
  { to: "/cover-letter", icon: Mail, title: "Cover Letter Generator", desc: "Tailored cover letters — professional, ATS, entry-level, reentry-friendly." },
  { to: "/job-match", icon: Search, title: "Job Match", desc: "Paste a posting you found and see how well your resume matches — plus what to change." },
  { to: "/mock-interview", icon: Mic, title: "Mock Interview Practice", desc: "Voice-ready practice with coaching feedback and a final scorecard." },
  { to: "/resources", icon: BookOpen, title: "Fair-Chance Employers & Resources", desc: "Fair-chance employers, apprenticeships, unions, and trades." },
  { to: "/pathways", icon: Map, title: "Career Pathways", desc: "Explore career ladders with pay, training, and time to advance." },
  { to: "/action-plan", icon: Target, title: "Career Action Plan", desc: "Personalized 30/60/90-day plan to keep you moving forward." },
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
              Build your resume, create cover letters, prepare for interviews, explore career pathways, and connect with
              employers who hire fair.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/assessment" className="bg-cta">Start My Career Plan</Link>
              <Link
                to="/resume"
                className="btn-secondary gap-2 border-primary-foreground text-primary-foreground hover:border-primary-foreground hover:text-primary-foreground"
              >
                <Upload className="w-4 h-4" /> Upload Existing Resume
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

      <section className="max-w-[1200px] mx-auto px-6 section-rhythm">
        <h2 className="t-h2">Where to begin</h2>
        <hr className="border-0 border-t border-border mt-6 mb-10" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <Link
              key={f.to}
              to={f.to}
              className="group border border-border bg-card p-8 hover:border-primary"
            >
              <div className="w-12 h-12 bg-secondary text-primary grid place-items-center">
                <f.icon className="w-5 h-5" />
              </div>
              <div className="mt-6 t-h3">{f.title}</div>
              <div className="text-muted-foreground mt-4">{f.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 pb-24">
        <hr className="border-0 border-t border-border" />
        <div className="mt-10 grid md:grid-cols-[auto_1fr] gap-10 items-start">
          <div className="t-stat">11</div>
          <p className="t-body-lg measure text-foreground">
            Eleven guided tools — assessment through action plan — each one building on the last, so nothing you write has
            to be written twice.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 pb-24">
        <div className="bg-card border border-border p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-10 justify-between">
          <div>
            <h2 className="t-h2">Talk to your Career Coach anytime</h2>
            <p className="text-muted-foreground mt-4 measure">
              A trauma-informed AI coach trained on reentry, apprenticeships, and second chance hiring. Available on every page.
            </p>
          </div>
          <Link to="/action-plan" className="bg-cta shrink-0">Create My Action Plan</Link>
        </div>
      </section>
    </div>
  );
}
