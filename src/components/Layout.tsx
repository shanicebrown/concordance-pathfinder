import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { MessageCircle, Menu, X } from "lucide-react";
import { CoachPanel } from "./CoachPanel";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/ai-fundamentals", label: "AI Fundamentals" },
  { to: "/assessment", label: "Assessment" },
  { to: "/career-exploration", label: "Career Exploration" },
  { to: "/resume", label: "Resume" },
  { to: "/cover-letter", label: "Cover Letter" },
  { to: "/job-match", label: "Job Match" },
  { to: "/mock-interview", label: "Mock Interview" },
  { to: "/pathways", label: "Pathways" },
  { to: "/prompt-builder", label: "Prompt Builder" },
  { to: "/resources", label: "Resources" },
  { to: "/action-plan", label: "Action Plan" },
] as const;

export function Layout() {
  const [open, setOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-card sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-card/90">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-brand-grad grid place-items-center text-primary-foreground font-bold">C</div>
            <div className="leading-tight">
              <div className="font-semibold">Concordance</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Healing · Equity · Hope</div>
            </div>
          </Link>
          <nav className="hidden lg:flex items-center gap-1">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="px-3 py-2 rounded-md text-sm text-foreground/80 hover:text-foreground hover:bg-accent transition"
                activeProps={{ className: "px-3 py-2 rounded-md text-sm bg-primary/10 text-primary font-medium" }}
                activeOptions={{ exact: true }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCoachOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm font-medium hover:opacity-90"
            >
              <MessageCircle className="w-4 h-4" /> Career Coach
            </button>
            <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="lg:hidden border-t border-border bg-card">
            <div className="max-w-7xl mx-auto px-4 py-2 grid grid-cols-2 gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="px-3 py-2 rounded-md text-sm hover:bg-accent"
                  activeProps={{ className: "px-3 py-2 rounded-md text-sm bg-primary/10 text-primary font-medium" }}
                >
                  {n.label}
                </Link>
              ))}
              <button
                onClick={() => { setCoachOpen(true); setOpen(false); }}
                className="col-span-2 mt-1 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm font-medium"
              >
                <MessageCircle className="w-4 h-4" /> Career Coach
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-sm text-muted-foreground flex flex-col sm:flex-row gap-2 justify-between">
          <div>© {new Date().getFullYear()} Concordance — Career Navigator AI</div>
          <div>Healing · Equity · Hope</div>
        </div>
      </footer>

      {/* Floating coach button */}
      <button
        onClick={() => setCoachOpen(true)}
        className="fixed bottom-5 right-5 z-30 sm:hidden rounded-full bg-primary text-primary-foreground p-4 shadow-lg"
        aria-label="Open career coach"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      <CoachPanel open={coachOpen} onClose={() => setCoachOpen(false)} />
    </div>
  );
}
