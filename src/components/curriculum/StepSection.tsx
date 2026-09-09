import { ChevronDown, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * One collapsible lesson step. Only one is open at a time on the page, so the
 * print button prints exactly what is on screen.
 */
export function StepSection({
  id,
  index,
  total,
  title,
  open,
  onToggle,
  onNext,
  nextLabel,
  children,
}: {
  id: string;
  index: number;
  total: number;
  title: string;
  open: boolean;
  onToggle: () => void;
  onNext?: () => void;
  nextLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border border-border bg-card">
      <h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <span className="flex items-baseline gap-3">
            <span aria-hidden className="font-display text-2xl text-primary">
              {index}
            </span>
            <span className="font-display text-xl">{title}</span>
          </span>
          <ChevronDown
            aria-hidden
            className={`h-5 w-5 shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h2>

      {open && (
        <div id={`${id}-panel`} className="border-t border-border px-6 py-6">
          {children}

          <div className="no-print mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-5">
            {onNext && (
              <Button onClick={onNext}>{nextLabel ?? "Next step"}</Button>
            )}
            <Button variant="outline" size="md" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print this step
            </Button>
            <span className="text-sm text-muted-foreground">
              Step {index} of {total}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
