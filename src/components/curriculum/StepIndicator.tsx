import type { CurriculumStep } from "@/data/curriculum";
import { cn } from "@/lib/utils";

/**
 * Horizontal step rail across the top of a lesson. Scrolls sideways on small
 * screens so every step stays reachable without shrinking the labels.
 */
export function StepIndicator({
  steps,
  activeId,
  visited,
  onSelect,
}: {
  steps: readonly CurriculumStep[];
  activeId: string;
  visited: readonly string[];
  onSelect: (id: string) => void;
}) {
  return (
    <nav aria-label="Lesson steps" className="no-print -mx-6 mt-8 overflow-x-auto px-6">
      <ol className="flex min-w-max items-stretch gap-2">
        {steps.map((s, i) => {
          const active = s.id === activeId;
          const seen = visited.includes(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex h-full min-h-12 items-center gap-2 border px-4 text-sm font-medium transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : seen
                      ? "border-primary/40 bg-secondary text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary",
                )}
              >
                <span aria-hidden className="font-display text-base">
                  {i + 1}
                </span>
                <span className="whitespace-nowrap">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
