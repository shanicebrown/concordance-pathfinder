import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { clearEverything } from "@/lib/session-reset";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { measure } from "@/styles/tokens";

/**
 * Shown at the top of every page where a participant creates something.
 * Two jobs: tell the truth about saving, and give a reliable way to wipe the
 * machine before handing it to the next person.
 */
export function KioskBanner() {
  const [confirming, setConfirming] = useState(false);

  return (
    <Callout variant="action" className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-cta" aria-hidden />
          <p className={`${measure} font-medium`}>
            Nothing on this site is saved. Download your work or email it to yourself before you finish.
          </p>
        </div>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Clear everything you've typed?</span>
            <Button variant="destructive" size="sm" onClick={clearEverything}>
              Yes, clear it
            </Button>
            <Button variant="outline" size="sm" onClick={() => setConfirming(false)}>
              Keep my work
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setConfirming(true)} className="shrink-0">
            <RotateCcw className="h-4 w-4" /> Clear my work and start over
          </Button>
        )}
      </div>
    </Callout>
  );
}
