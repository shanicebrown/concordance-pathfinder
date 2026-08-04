import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listParticipants, type Participant } from "@/lib/coach.functions";
import { JOURNEY } from "@/lib/journey";
import { Loader2, ShieldAlert, Search, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({
    meta: [
      { title: "Coach Dashboard — Concordance Career Navigator" },
      { name: "description", content: "Track participant progress across the 7-step career journey." },
      { property: "og:title", content: "Coach Dashboard — Concordance Career Navigator" },
      { property: "og:description", content: "Track participant progress across the 7-step career journey." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const load = useServerFn(listParticipants);
  const [rows, setRows] = useState<Participant[] | null>(null);
  const [denied, setDenied] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "stalled" | "done">("all");

  useEffect(() => {
    load({}).then(setRows).catch(() => setDenied(true));
  }, [load]);

  const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;

  const filtered = useMemo(() => {
    if (!rows) return [];
    return rows.filter((p) => {
      const hay = `${p.firstName ?? ""} ${p.email}`.toLowerCase();
      if (q && !hay.includes(q.toLowerCase())) return false;
      const complete = p.completed.length === JOURNEY.length;
      const stale = !p.lastActive || new Date(p.lastActive).getTime() < cutoff;
      if (filter === "done") return complete;
      if (filter === "stalled") return !complete && stale;
      if (filter === "active") return !complete && !stale;
      return true;
    });
  }, [rows, q, filter, cutoff]);

  if (denied) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShieldAlert className="w-10 h-10 text-destructive mx-auto" />
        <h1 className="text-2xl font-bold mt-4">Coaches only</h1>
        <p className="text-muted-foreground mt-2">This account does not have coach/admin access.</p>
      </div>
    );
  }

  const total = rows?.length ?? 0;
  const finished = rows?.filter((p) => p.completed.length === JOURNEY.length).length ?? 0;
  const stalled = rows?.filter((p) => p.completed.length < JOURNEY.length && (!p.lastActive || new Date(p.lastActive).getTime() < cutoff)).length ?? 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-primary font-semibold">Staff view</div>
          <h1 className="text-3xl font-bold mt-1 flex items-center gap-2"><Users className="w-7 h-7 text-primary" /> Coach Dashboard</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Progress across the 7-step journey. Only step status and pathway are stored — resumes, letters and interview
            transcripts stay on the participant's device.
          </p>
        </div>
        <Link to="/admin/purge" className="rounded-md border border-input px-3 py-2 text-sm hover:bg-accent">Data purge tool</Link>
      </div>

      <div className="mt-6 grid sm:grid-cols-3 gap-4">
        <Stat label="Participants" value={rows ? total : undefined} />
        <Stat label="Completed all 7 steps" value={rows ? finished : undefined} />
        <Stat label="Stalled 14+ days" value={rows ? stalled : undefined} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Search name or email"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex gap-1">
          {(["all", "active", "stalled", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-md text-sm capitalize ${filter === f ? "bg-primary text-primary-foreground" : "border border-input hover:bg-accent"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {!rows && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground mt-8" />}

      {rows && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="p-3 font-medium">Participant</th>
                <th className="p-3 font-medium">Pathway</th>
                <th className="p-3 font-medium">Steps</th>
                <th className="p-3 font-medium">Progress</th>
                <th className="p-3 font-medium">Last active</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-border align-middle">
                  <td className="p-3">
                    <div className="font-medium">{p.firstName ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{p.email}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.category ?? "Not chosen"}</td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      {JOURNEY.map((s) => {
                        const done = p.completed.includes(s.n);
                        const active = !done && p.inProgress.includes(s.n);
                        return (
                          <span
                            key={s.n}
                            title={`Step ${s.n}: ${s.label} — ${done ? "complete" : active ? "in progress" : "not started"}`}
                            className={`w-6 h-6 grid place-items-center rounded text-[10px] font-semibold ${
                              done ? "bg-primary text-primary-foreground" : active ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {s.n}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="p-3 whitespace-nowrap">{p.completed.length}/{JOURNEY.length}</td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    {p.lastActive ? new Date(p.lastActive).toLocaleDateString() : "Never"}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No participants match this view.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value ?? "—"}</div>
    </div>
  );
}