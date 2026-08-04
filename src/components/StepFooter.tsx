import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { JOURNEY, nextStep } from "@/lib/journey";
import { markStep } from "@/lib/progress";
import { useAuth } from "@/lib/auth-context";

/**
 * Renders the "next step" navigation at the bottom of each journey page and
 * records progress. PRIVACY: only the step number/status/category is stored.
 */
export function StepFooter({ step, done, category }: { step: number; done?: boolean; category?: string | null }) {
  const { user } = useAuth();
  const next = nextStep(step);
  const current = JOURNEY.find((s) => s.n === step);

  useEffect(() => {
    if (!user) return;
    void markStep(user.id, step, done ? "complete" : "in_progress", category ?? null);
  }, [user, step, done, category]);

  return (
    <div className="mt-10 rounded-xl border border-border bg-card p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-sm">
        {done ? <CheckCircle2 className="w-5 h-5 text-primary" /> : <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/40" />}
        <span className="text-muted-foreground">
          Step {step} of {JOURNEY.length}
          {current ? ` · ${current.label}` : ""}
          {done ? " · complete" : ""}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {user && (
          <Link to="/dashboard" className="inline-flex items-center rounded-md border border-input px-4 py-2 text-sm hover:bg-accent">
            My dashboard
          </Link>
        )}
        {next ? (
          <Link to={next.to} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90">
            Next: {next.label} <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link to="/" className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90">
            You've finished the journey <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
