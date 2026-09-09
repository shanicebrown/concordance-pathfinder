import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { JOURNEY, nextStep } from "@/lib/journey";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

/** Renders the "next step" navigation at the bottom of each journey page. */
export function StepFooter({ step, done }: { step: number; done?: boolean; category?: string | null }) {
  const next = nextStep(step);
  const current = JOURNEY.find((s) => s.n === step);
  const target = next ?? { to: "/", label: "You've finished the journey" };

  return (
    <Card className="mt-10 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-sm">
        {done ? (
          <CheckCircle2 className="h-5 w-5 text-primary" />
        ) : (
          <span className="h-5 w-5 rounded-full border-2 border-border" />
        )}
        <span className="text-muted-foreground">
          Step {step} of {JOURNEY.length}
          {current ? ` · ${current.label}` : ""}
          {done ? " · complete" : ""}
        </span>
      </div>
      <Link to={target.to} className={buttonVariants({ variant: "primary", size: "sm" })}>
        {next ? `Next: ${next.label}` : target.label} <ArrowRight className="h-4 w-4" />
      </Link>
    </Card>
  );
}
