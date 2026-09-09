import { Lock, MessageSquare, Printer, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { printScope } from "@/lib/print-scope";
import { cn } from "@/lib/utils";

/**
 * The two-layer rule for the Know Your Rights page.
 *
 * Layer 1 is the official language, reproduced character for character, in a
 * bordered serif panel. Layer 2 is the plain-language version, in a tinted
 * sans-serif panel directly below it. They are never merged, and Layer 2 is
 * never rendered without a Layer 1 above it.
 */

/** Official language. Serif, bordered, locked. Never edited. */
export function LayerOne({
  paragraphs,
  citation,
  list,
  className,
}: {
  paragraphs: string[];
  /** Smaller muted source line under the panel. */
  citation?: string;
  /** An ordered-as-written list rendered after the paragraphs. */
  list?: string[];
  className?: string;
}) {
  return (
    <div className={cn("border border-border bg-card p-5", className)}>
      <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
        <Lock className="h-4 w-4" aria-hidden />
        Official language — unchanged
      </div>
      <div className="t-legal space-y-3">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {list && (
          <ul className="ml-5 list-disc space-y-1">
            {list.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        )}
      </div>
      {citation && <p className="mt-3 text-sm text-ink-muted">{citation}</p>}
    </div>
  );
}

/** Plain-language version. Sans-serif, tinted, slightly larger. */
export function LayerTwo({ paragraphs, className }: { paragraphs: string[]; className?: string }) {
  return (
    <div className={cn("border border-border border-t-0 bg-secondary p-5", className)}>
      <h4 className="mb-3 flex items-center gap-2 text-base font-semibold">
        <MessageSquare className="h-4 w-4 text-primary" aria-hidden />
        In plain words
      </h4>
      <div className="t-plain space-y-3">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

/** Layer 1 with its Layer 2 beneath it. Layer 2 alone is not possible here. */
export function LayerPair({
  official,
  plain,
  citation,
  list,
  className,
}: {
  official: string[];
  plain?: string[];
  citation?: string;
  list?: string[];
  className?: string;
}) {
  return (
    <div className={cn("mt-4", className)}>
      <LayerOne paragraphs={official} citation={citation} list={list} />
      {plain && <LayerTwo paragraphs={plain} />}
    </div>
  );
}

export function PrintButton({ targetId, label = "Print this" }: { targetId: string; label?: string }) {
  return (
    <Button variant="outline" size="sm" className="no-print" onClick={() => printScope(targetId)}>
      <Printer className="h-4 w-4" /> {label}
    </Button>
  );
}

export function LinkList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="mt-6 border border-border bg-card p-5">
      <h4 className="text-base font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-start gap-2 text-primary underline underline-offset-4 hover:text-cta"
            >
              <span>{l.label}</span>
              <ExternalLink className="mt-1 h-4 w-4 shrink-0" aria-hidden />
            </a>
            <div className="break-all text-sm text-ink-muted">{l.href}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every section ends with a route to a human. */
export function TalkToAHuman() {
  return (
    <p className="mt-6 border-l-4 border-primary bg-secondary p-4 t-plain">
      Talk to your coach or the Concordance Legal Team.
    </p>
  );
}
