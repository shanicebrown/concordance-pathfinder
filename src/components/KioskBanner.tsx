import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { clearEverything } from "@/lib/session-reset";

/**
 * Shown at the top of every page where a participant creates something.
 * Two jobs: tell the truth about saving, and give a reliable way to wipe the
 * machine before handing it to the next person.
 */
export function KioskBanner() {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="border-l-4 border-cta bg-secondary p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-cta" aria-hidden />
          <p className="max-w-[60ch] font-medium">
            Nothing on this site is saved. Download your work or email it to yourself before you finish.
          </p>
        </div>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Clear everything you've typed?</span>
            <button
              type="button"
              onClick={clearEverything}
              className="inline-flex min-h-[44px] items-center gap-2 bg-destructive px-4 text-sm font-medium text-destructive-foreground"
            >
              Yes, clear it
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="inline-flex min-h-[44px] items-center border border-input bg-background px-4 text-sm font-medium"
            >
              Keep my work
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 border border-input bg-background px-4 text-sm font-medium"
          >
            <RotateCcw className="h-4 w-4" /> Clear my work and start over
          </button>
        )}
      </div>
    </div>
  );
}
