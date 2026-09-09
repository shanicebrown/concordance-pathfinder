import { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";

/**
 * Carried over from the retired Job Board, unchanged. Used by Career Research
 * and by the standalone Know Your Rights page.
 */
export function KnowYourRights() {
  const [open, setOpen] = useState(true);

  return (
    <section className="border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <h2 className="font-display text-xl">Know your rights in St. Louis</h2>
        <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-3 px-5 pb-5 text-sm measure">
          <p>
            St. Louis City Ordinance 71074 covers private employers with 10 or more employees. They cannot ask about your
            criminal history until they've decided you're otherwise qualified for the job. Employers who break this rule
            repeatedly can lose their business license.
          </p>
          <p>
            An employer may still ask later in the process, and may still run a background check. Your career coach can help
            you prepare for that conversation.
          </p>
          <p className="font-medium">
            Rules can be different depending on where you're applying. Ask your career coach about the city and state where
            the job is.
          </p>
        </div>
      )}
    </section>
  );
}

/** Outbound job-search links preserved from the retired Job Board. */
export function OtherPlacesToLook() {
  return (
    <section className="mt-12 border-t border-border pt-6">
      <h2 className="font-display text-xl">Other places to look</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        <a href="https://www.indeed.com/" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm">
          Indeed <ExternalLink className="h-4 w-4" />
        </a>
        <a href="https://www.honestjobs.com/" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm">
          Honest Jobs <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
