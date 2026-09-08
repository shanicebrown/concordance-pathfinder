import { Link } from "@tanstack/react-router";
import { Check, Lock, MapPin } from "lucide-react";
import { JOURNEY } from "@/lib/journey";

/** Node positions along the winding road, in viewBox units (1000 x 460). */
const POINTS = [
  { x: 92, y: 340 },
  { x: 300, y: 140 },
  { x: 500, y: 330 },
  { x: 700, y: 130 },
  { x: 908, y: 318 },
];

const ROAD =
  "M 92 340 C 170 210, 235 140, 300 140 S 435 330, 500 330 S 640 130, 700 130 S 845 318, 908 318";

type State = "done" | "current" | "locked";

function stateFor(n: number, done: Set<number>, current: number): State {
  if (done.has(n)) return "done";
  if (n === current) return "current";
  return "locked";
}

function nodeClasses(state: State) {
  if (state === "current")
    return "border-[var(--cta)] bg-[var(--cta)] text-white shadow-[0_8px_0_0_var(--purple-700)] -translate-y-1";
  if (state === "done")
    return "bg-muted text-muted-foreground border-border shadow-[inset_0_3px_6px_rgba(0,0,0,0.18)] translate-y-1";
  return "bg-card text-muted-foreground border-border shadow-[0_6px_0_0_var(--border)]";
}

/**
 * A literal winding path with pressed / popped nodes.
 * Completed stops sink and gray out, the current stop pops up in colour with a
 * "You are here" pin, and locked stops stay raised but muted.
 */
export function WindingPath({ done, current }: { done: Set<number>; current: number }) {
  const idx = Math.max(0, JOURNEY.findIndex((s) => s.n === current));
  const travelled = JOURNEY.length > 1 ? idx / (JOURNEY.length - 1) : 0;

  return (
    <div>
      {/* Desktop: real curvy road */}
      <div className="relative hidden lg:block">
        <svg viewBox="0 0 1000 460" className="w-full" role="img" aria-label="Your career path">
          <path d={ROAD} fill="none" stroke="var(--border)" strokeWidth="34" strokeLinecap="round" />
          {travelled > 0 && (
            <path
              d={ROAD}
              pathLength={1}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="34"
              strokeLinecap="round"
              strokeDasharray={`${travelled} 1`}
              style={{ transition: "stroke-dasharray 150ms ease-out" }}
            />
          )}
          <path
            d={ROAD}
            fill="none"
            stroke="var(--background)"
            strokeWidth="3"
            strokeDasharray="14 16"
            strokeLinecap="round"
          />
        </svg>

        {JOURNEY.map((s, i) => {
          const p = POINTS[i] ?? POINTS[POINTS.length - 1]!;
          const state = stateFor(s.n, done, current);
          const above = p.y < 240;
          return (
            <div
              key={s.n}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(p.x / 1000) * 100}%`, top: `${(p.y / 460) * 100}%` }}
            >
              <div className={`group relative flex flex-col items-center ${above ? "flex-col-reverse" : ""}`}>
                <Link
                  to={s.to}
                  aria-label={`Step ${s.n}: ${s.label}`}
                  className={`relative grid h-16 w-16 place-items-center rounded-full border-2 text-lg font-semibold transition-transform duration-150 hover:-translate-y-1 ${nodeClasses(state)}`}
                >
                  {state === "done" ? (
                    <Check className="h-6 w-6" />
                  ) : state === "current" ? (
                    <MapPin className="h-7 w-7" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </Link>

                {/* Locked-stop preview tooltip */}
                {state === "locked" && (
                  <div
                    className={`pointer-events-none absolute left-1/2 z-20 w-56 -translate-x-1/2 rounded-lg border bg-card p-3 text-left opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 ${
                      above ? "bottom-full mb-3" : "top-full mt-3"
                    }`}
                  >
                    <div className="t-label mb-1 text-[11px] text-cta">Coming up</div>
                    <div className="text-sm font-semibold">{s.label}</div>
                    <div className="text-sm text-muted-foreground">{s.blurb}</div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Complete Step {s.n - 1} to unlock.
                    </div>
                    <div
                      className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border bg-card ${
                        above ? "bottom-[-5px] border-b-0 border-l-0" : "top-[-5px] border-r-0 border-t-0"
                      }`}
                      aria-hidden
                    />
                  </div>
                )}

                <div className={`w-44 text-center ${above ? "mb-4" : "mt-4"}`}>
                  {state === "current" && (
                    <div className="t-label text-[11px] text-cta">You are here</div>
                  )}
                  <div className="text-sm font-semibold">Step {s.n}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile / tablet: stacked zig-zag along a vertical road */}
      <ol className="relative lg:hidden">
        <div className="absolute left-8 top-6 bottom-6 w-[26px] -translate-x-1/2 rounded-full bg-border" aria-hidden />
        <div
          className="absolute left-8 top-6 w-[26px] -translate-x-1/2 rounded-full bg-primary"
          style={{ height: `calc((100% - 3rem) * ${travelled})`, transition: "height 150ms ease-out" }}
          aria-hidden
        />
        {JOURNEY.map((s) => {
          const state = stateFor(s.n, done, current);
          return (
            <li key={s.n} className="relative flex items-center gap-4 py-3 pl-0">
              <Link
                to={s.to}
                aria-label={`Step ${s.n}: ${s.label}`}
                className={`z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 font-semibold ${nodeClasses(state)}`}
              >
                {state === "done" ? (
                  <Check className="h-5 w-5" />
                ) : state === "current" ? (
                  <MapPin className="h-6 w-6" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
              </Link>
              <div className="min-w-0">
                {state === "current" && <div className="t-label text-[11px] text-cta">You are here</div>}
                <div className="font-semibold">Step {s.n}: {s.label}</div>
                <div className="text-sm text-muted-foreground">{s.blurb}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
