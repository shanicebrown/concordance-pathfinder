import { Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, MapPin } from "lucide-react";
import { JOURNEY } from "@/lib/journey";

/**
 * Vertical guided path with a "You are here" pin that glides between stops
 * as steps get completed. Motion is subtle and respects reduced-motion.
 */
export function JourneyPath({ done, started, current }: { done: Set<number>; started: Set<number>; current: number }) {
  const wrapRef = useRef<HTMLOListElement | null>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [pinTop, setPinTop] = useState<number | null>(null);
  const [fill, setFill] = useState(0);

  const measure = () => {
    const wrap = wrapRef.current;
    const node = nodeRefs.current[current];
    if (!wrap || !node) return;
    const top = node.getBoundingClientRect().top - wrap.getBoundingClientRect().top + node.offsetHeight / 2;
    setPinTop(top);
    setFill(top);
  };

  useLayoutEffect(measure);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });

  return (
    <ol ref={wrapRef} className="relative mt-8 pl-14">
      {/* spine */}
      <div className="absolute left-[26px] top-4 bottom-4 w-[2px] bg-border" aria-hidden />
      <div
        className="absolute left-[26px] top-4 w-[2px] bg-primary"
        style={{ height: Math.max(0, fill - 16), transition: "height 600ms ease-out" }}
        aria-hidden
      />

      {/* the pin */}
      {pinTop !== null && (
        <div
          className="absolute left-0 z-10 -translate-y-1/2 pointer-events-none"
          style={{ top: pinTop, transition: "top 600ms ease-out" }}
          aria-hidden
        >
          <span className="grid h-[52px] w-[52px] place-items-center rounded-full bg-cta text-primary-foreground shadow-md ring-4 ring-background">
            <MapPin className="h-6 w-6" />
          </span>
        </div>
      )}

      {JOURNEY.map((s) => {
        const isDone = done.has(s.n);
        const isCurrent = s.n === current;
        return (
          <li key={s.n} className="relative pb-3 last:pb-0">
            <div
              ref={(el) => {
                nodeRefs.current[s.n] = el;
              }}
              className={`absolute -left-14 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border-2 text-sm font-semibold ${
                isDone
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground"
              }`}
            >
              {isDone ? <Check className="h-4 w-4" /> : s.n}
            </div>
            <Link
              to={s.to}
              className={`flex items-center gap-3 rounded-lg border bg-card p-4 hover:border-primary ${
                isCurrent ? "border-primary" : "border-border"
              }`}
            >
              <div className="min-w-0">
                {isCurrent && (
                  <div className="t-label text-[11px] text-cta">You are here</div>
                )}
                <div className="font-medium">Step {s.n}: {s.label}</div>
                <div className="text-sm text-muted-foreground truncate">{s.blurb}</div>
              </div>
              <div className="ml-auto shrink-0 text-xs text-muted-foreground">
                {isDone ? "Complete" : started.has(s.n) ? "In progress" : "Not started"}
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
