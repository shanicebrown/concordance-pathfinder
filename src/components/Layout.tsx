import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { MessageCircle, Menu, X } from "lucide-react";
import { CoachPanel } from "./CoachPanel";

const NAV = [
  { to: "/", label: "Home" },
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
      <header className="border-b border-border bg-background sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-brand-grad grid place-items-center text-primary-foreground font-bold">C</div>
            <div className="leading-tight">
              <div className="font-display text-lg font-bold">Concordance</div>
              <div className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">Healing · Equity · Hope</div>
            </div>
          </Link>
          <nav className="hidden 2xl:flex flex-1 flex-wrap items-center justify-center gap-x-1">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="px-2 py-2 text-[14px] whitespace-nowrap text-foreground/80 hover:text-primary"
                activeProps={{ className: "px-2 py-2 text-[14px] whitespace-nowrap text-primary font-medium border-b-2 border-primary" }}
                activeOptions={{ exact: true }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCoachOpen(true)}
              className="hidden sm:inline-flex shrink-0 items-center gap-2 bg-cta text-[14px]"
            >
              <MessageCircle className="w-4 h-4" /> Career Coach
            </button>
            <button className="2xl:hidden min-w-12 min-h-12 grid place-items-center" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="2xl:hidden border-t border-border bg-background">
            <div className="max-w-[1200px] mx-auto px-6 py-4 grid grid-cols-2 gap-2">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="px-3 py-3 text-[15px] min-h-12 flex items-center hover:text-primary"
                  activeProps={{ className: "px-3 py-3 text-[15px] min-h-12 flex items-center text-primary font-medium" }}
                >
                  {n.label}
                </Link>
              ))}
              <button
                onClick={() => { setCoachOpen(true); setOpen(false); }}
                className="col-span-2 mt-2 inline-flex items-center justify-center gap-2 bg-cta text-[15px]"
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

      <footer className="border-t border-border bg-background mt-16">
        <div className="max-w-[1200px] mx-auto px-6 py-10 text-[15px] text-muted-foreground flex flex-col sm:flex-row gap-2 justify-between">
          <div>© {new Date().getFullYear()} Concordance — Career Navigator AI</div>
          <div>Healing · Equity · Hope</div>
        </div>
      </footer>

      {/* Floating coach button */}
      <button
        onClick={() => setCoachOpen(true)}
        className="fixed bottom-5 right-5 z-30 sm:hidden rounded-full bg-primary text-primary-foreground p-4 min-w-12 min-h-12"
        aria-label="Open career coach"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      <CoachPanel open={coachOpen} onClose={() => setCoachOpen(false)} />
    </div>
  );
}
