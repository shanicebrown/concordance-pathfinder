import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, FileText, Mail, Search, Mic, Map, BookOpen, Target, Sparkles, Upload, GraduationCap } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Concordance Career Navigator AI" },
      { name: "description", content: "Your career journey starts here. AI-powered resumes, interviews, and second-chance opportunities." },
    ],
  }),
  component: Home,
});

const FEATURES = [
  { to: "/ai-fundamentals", icon: GraduationCap, title: "AI Fundamentals", desc: "New to AI? Start here. What it is, what it can do, and where it gets things wrong." },
  { to: "/assessment", icon: ClipboardList, title: "Career Assessment", desc: "Discover careers that fit your strengths, interests, and goals." },
  { to: "/resume", icon: FileText, title: "Resume Builder", desc: "Upload or build a powerful, ATS-ready resume using the APR method." },
  { to: "/cover-letter", icon: Mail, title: "Cover Letter Generator", desc: "Tailored cover letters — professional, ATS, entry-level, reentry-friendly." },
  { to: "/job-match", icon: Search, title: "Job Match", desc: "Paste a posting you found and see how well your resume matches — plus what to change." },
  { to: "/mock-interview", icon: Mic, title: "Mock Interview Practice", desc: "Voice-ready practice with coaching feedback and a final scorecard." },
  { to: "/resources", icon: BookOpen, title: "Second Chance Resources", desc: "Felony-friendly employers, apprenticeships, unions, and trades." },
  { to: "/pathways", icon: Map, title: "Career Pathways", desc: "Explore career ladders with pay, training, and time to advance." },
  { to: "/action-plan", icon: Target, title: "Career Action Plan", desc: "Personalized 30/60/90-day plan to keep you moving forward." },
] as const;

function Home() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-brand-grad opacity-95" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 sm:py-28 text-primary-foreground">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-xs uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5" /> Healing · Equity · Hope
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight max-w-3xl">
            Your Career Journey Starts Here
          </h1>
          <p className="mt-5 text-lg sm:text-xl max-w-2xl text-primary-foreground/90">
            Build your resume, create cover letters, prepare for interviews, explore career pathways, and connect with second-chance opportunities.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/assessment"
              className="inline-flex items-center gap-2 rounded-md bg-white text-primary px-5 py-3 font-semibold hover:bg-white/90"
            >
              Start My Career Plan
            </Link>
            <Link
              to="/resume"
              className="inline-flex items-center gap-2 rounded-md bg-white/15 backdrop-blur border border-white/30 text-white px-5 py-3 font-semibold hover:bg-white/25"
            >
              <Upload className="w-4 h-4" /> Upload Existing Resume
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => (
            <Link
              key={f.to}
              to={f.to}
              className="group rounded-xl border border-border bg-card p-5 hover:border-primary hover:shadow-md transition"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center group-hover:bg-primary group-hover:text-primary-foreground transition">
                <f.icon className="w-5 h-5" />
              </div>
              <div className="mt-3 font-semibold">{f.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{f.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="rounded-2xl bg-card border border-border p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Talk to your Career Coach anytime</h2>
            <p className="text-muted-foreground mt-2 max-w-xl">
              A trauma-informed AI coach trained on reentry, apprenticeships, and second-chance employment. Available on every page.
            </p>
          </div>
          <Link to="/action-plan" className="rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90">
            Create My Action Plan
          </Link>
        </div>
      </section>
    </div>
  );
}
