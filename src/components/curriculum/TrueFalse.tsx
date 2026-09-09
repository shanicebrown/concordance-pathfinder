import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export type TrueFalseItem = { q: string; answer: boolean };

/** True-or-false questions with instant feedback and no score. */
export function TrueFalse({ items }: { items: readonly TrueFalseItem[] }) {
  const [picked, setPicked] = useState<Record<number, boolean | undefined>>({});

  return (
    <ol className="space-y-4">
      {items.map((item, i) => {
        const choice = picked[i];
        const answered = choice !== undefined;
        const right = answered && choice === item.answer;
        return (
          <li key={i} className="border border-border p-4">
            <p className="measure font-medium">
              {i + 1}. &ldquo;{item.q}&rdquo;
            </p>
            <div className="no-print mt-3 flex flex-wrap gap-2">
              {[true, false].map((v) => (
                <Button
                  key={String(v)}
                  variant="outline"
                  size="sm"
                  aria-pressed={choice === v}
                  onClick={() => setPicked((p) => ({ ...p, [i]: v }))}
                  className={choice === v ? "border-primary bg-primary/5 text-primary" : ""}
                >
                  {v ? "True" : "False"}
                </Button>
              ))}
            </div>
            {answered && (
              <p
                className={`mt-3 flex items-start gap-2 text-sm font-medium ${right ? "text-primary" : "text-destructive"}`}
              >
                {right ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <X className="mt-0.5 h-4 w-4 shrink-0" />}
                {right
                  ? `Right. The answer is ${item.answer ? "TRUE" : "FALSE"}.`
                  : `Not quite. The answer is ${item.answer ? "TRUE" : "FALSE"}.`}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
