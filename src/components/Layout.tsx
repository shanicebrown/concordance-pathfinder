import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { MessageCircle, Menu, X } from "lucide-react";
import { CoachPanel } from "./CoachPanel";

/** Grouped the way the program actually runs, so people can see where they are. */
const NAV_GROUPS = [
  {
    label: "Week 1 — Career Exploration",
    items: [
      { to: "/career-exploration", label: "Career Exploration" },
      { to: "/assessment", label: "Assessment" },
      { to: "/career-research", label: "Career Research" },
      { to: "/prep", label: "1:1 Prep" },
    ],
  },
  {
    label: "Weeks 2–4 — Career Readiness Training",
    items: [
      { to: "/resume", label: "Resume" },
      { to: "/cover-letter", label: "Cover Letter" },
      { to: "/mock-interview", label: "Mock Interview" },
    ],
  },
  {
    label: "Anytime",
    items: [
      { to: "/workbook", label: "Workbook" },
      { to: "/action-plan", label: "Action Plan" },
      { to: "/prompt-library", label: "Prompt Library" },
      { to: "/resources", label: "Resources" },
      { to: "/know-your-rights", label: "Know Your Rights" },
    ],
  },
] as const;


export function Layout() {
  const [open, setOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-background sticky top-0 z-30">
        <div className="max-w-shell mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-brand-grad grid place-items-center text-primary-foreground font-bold">C</div>
            <div className="leading-tight">
              <div className="font-display text-lg font-bold">Concordance</div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Healing · Equity · Hope</div>
            </div>
          </Link>
          <nav className="hidden 2xl:flex flex-1 flex-wrap items-center justify-center gap-x-1">
            <Link
              to="/"
              className="px-2 py-2 text-sm whitespace-nowrap text-foreground/80 hover:text-primary"
              activeProps={{ className: "px-2 py-2 text-sm whitespace-nowrap text-primary font-medium border-b-2 border-primary" }}
              activeOptions={{ exact: true }}
            >
              Home
            </Link>
            {NAV_GROUPS.map((g) => (
              <div key={g.label} className="flex items-center gap-x-1 border-l border-border pl-2 ml-1" title={g.label}>
                {g.items.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    className="px-2 py-2 text-sm whitespace-nowrap text-foreground/80 hover:text-primary"
                    activeProps={{ className: "px-2 py-2 text-sm whitespace-nowrap text-primary font-medium border-b-2 border-primary" }}
                    activeOptions={{ exact: true }}
                  >
                    {n.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
         <div className="flex items-center gap-2">
            <button
              onClick={() => setCoachOpen(true)}
              className="hidden sm:inline-flex shrink-0 items-center gap-2 bg-cta text-sm"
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
            <div className="max-w-shell mx-auto px-6 py-4">
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center px-3 py-3 t-caption hover:text-primary"
              >
                Home
              </Link>
              {NAV_GROUPS.map((g) => (
                <div key={g.label} className="mt-4">
                  <div className="px-3 text-xs uppercase tracking-wider text-muted-foreground">{g.label}</div>
                  <div className="mt-1 grid grid-cols-2 gap-1">
                    {g.items.map((n) => (
                      <Link
                        key={n.to}
                        to={n.to}
                        onClick={() => setOpen(false)}
                        className="px-3 py-3 t-caption min-h-12 flex items-center hover:text-primary"
                        activeProps={{ className: "px-3 py-3 t-caption min-h-12 flex items-center text-primary font-medium" }}
                      >
                        {n.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <button
                onClick={() => { setCoachOpen(true); setOpen(false); }}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-cta t-caption"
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
        <div className="max-w-shell mx-auto px-6 py-10 t-caption text-muted-foreground flex flex-col sm:flex-row gap-2 justify-between">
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
