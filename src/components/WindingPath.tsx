import { Link } from "@tanstack/react-router";
import { JOURNEY, PHASE_LABEL } from "@/lib/journey";

/**
 * The program roadmap as a literal winding road.
 *
 * There is no login and no stored progress, so nothing here is locked or
 * greyed out — every stop is open, in the order Concordance runs the program.
 * Hovering a stop tells you what happens there.
 */

const VIEW_W = 1000;
const VIEW_H = 470;

/** Serpentine points: alternating high and low along the road. */
function pointFor(i: number, count: number) {
  const left = 70;
  const span = VIEW_W - left * 2;
  const x = count > 1 ? left + (span * i) / (count - 1) : VIEW_W / 2;
  const y = i % 2 === 0 ? 330 : 150;
  return { x, y };
}

function roadPath(count: number) {
  const pts = Array.from({ length: count }, (_, i) => pointFor(i, count));
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const midX = (prev.x + cur.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${cur.y}, ${cur.x} ${cur.y}`;
  }
  return d;
}

export function WindingPath() {
  const count = JOURNEY.length;
  const road = roadPath(count);

  return (
    <div>
      {/* Desktop: real curvy road */}
      <div className="relative hidden lg:block">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full" role="img" aria-label="The Concordance program roadmap">
          <path d={road} fill="none" stroke="var(--border)" strokeWidth="30" strokeLinecap="round" />
          <path d={road} fill="none" stroke="var(--background)" strokeWidth="3" strokeDasharray="14 16" strokeLinecap="round" />
        </svg>

        {JOURNEY.map((s, i) => {
          const p = pointFor(i, count);
          const above = p.y < 240;
          return (
            <div
              key={s.n}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(p.x / VIEW_W) * 100}%`, top: `${(p.y / VIEW_H) * 100}%` }}
            >
              <div className={`group relative flex flex-col items-center ${above ? "flex-col-reverse" : ""}`}>
                <Link
                  to={s.to}
                  aria-label={`Step ${s.n}: ${s.label}`}
                  className="relative grid h-16 w-16 place-items-center rounded-full border-2 border-[var(--cta)] bg-card text-lg font-semibold text-primary shadow-[0_6px_0_0_var(--border)] transition-transform duration-150 hover:-translate-y-1"
                >
                  {s.n}
                </Link>

                <div
                  className={`pointer-events-none absolute left-1/2 z-20 w-60 -translate-x-1/2 border bg-card p-3 text-left opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 ${
                    above ? "bottom-full mb-3" : "top-full mt-3"
                  }`}
                >
                  <div className="t-label text-[11px] text-cta">{PHASE_LABEL[s.phase]}</div>
                  <div className="text-sm font-semibold">{s.label}</div>
                  <div className="text-sm text-muted-foreground">{s.blurb}</div>
                </div>

                <div className={`w-40 text-center ${above ? "mb-4" : "mt-4"}`}>
                  <div className="text-sm font-semibold">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{PHASE_LABEL[s.phase]}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile / tablet: stacked stops along a vertical road */}
      <ol className="relative lg:hidden">
        <div className="absolute left-8 top-6 bottom-6 w-[26px] -translate-x-1/2 rounded-full bg-border" aria-hidden />
        {JOURNEY.map((s) => (
          <li key={s.n} className="relative flex items-center gap-4 py-3">
            <Link
              to={s.to}
              aria-label={`Step ${s.n}: ${s.label}`}
              className="z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-[var(--cta)] bg-card font-semibold text-primary"
            >
              {s.n}
            </Link>
            <div className="min-w-0">
              <div className="t-label text-[11px] text-cta">{PHASE_LABEL[s.phase]}</div>
              <div className="font-semibold">{s.label}</div>
              <div className="text-sm text-muted-foreground">{s.blurb}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
