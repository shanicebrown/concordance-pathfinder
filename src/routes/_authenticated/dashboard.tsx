import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { JOURNEY } from "@/lib/journey";
import { fetchProgress, type ProgressRow } from "@/lib/progress";
import { deleteMyAccount } from "@/lib/account.functions";
import { CheckCircle2, Circle, Loader2, LogOut, ShieldCheck, Trash2, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your Dashboard — Concordance Career Navigator" },
      { name: "description", content: "Pick up your 7-step career journey where you left off." },
      { property: "og:title", content: "Your Dashboard — Concordance Career Navigator" },
      { property: "og:description", content: "Pick up your 7-step career journey where you left off." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { user, firstName } = useAuth();
  const navigate = useNavigate();
  const del = useServerFn(deleteMyAccount);
  const [rows, setRows] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [isCoach, setIsCoach] = useState(false);

  useEffect(() => {
    if (!user) return;
    void fetchProgress(user.id).then((r) => { setRows(r); setLoading(false); });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    void supabase
      .rpc("has_role", { _user_id: user.id, _role: "admin" })
      .then(({ data }) => setIsCoach(Boolean(data)));
  }, [user]);

  const done = new Set(rows.filter((r) => r.status === "complete").map((r) => r.step_number));
  const started = new Set(rows.map((r) => r.step_number));
  const current = JOURNEY.find((s) => !done.has(s.n)) ?? JOURNEY[JOURNEY.length - 1]!;
  const category = rows.find((r) => r.category)?.category ?? null;

  async function signOut() {
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  async function removeAccount() {
    setBusy(true);
    try {
      await del({});
      await supabase.auth.signOut();
      void navigate({ to: "/", replace: true });
    } catch (e) {
      alert("Could not delete account: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{firstName ? `Welcome back, ${firstName}` : "Your journey"}</h1>
          <p className="text-muted-foreground mt-2">
            {done.size} of {JOURNEY.length} steps complete{category ? ` · Pathway: ${category}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isCoach && (
            <Link to="/coach" className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm font-medium hover:opacity-90">
              <Users className="w-4 h-4" /> Coach dashboard
            </Link>
          )}
          <button onClick={signOut} className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-accent">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-brand-grad p-6 text-primary-foreground">
        <div className="text-xs uppercase tracking-wider opacity-90">Continue where you left off</div>
        <div className="text-2xl font-semibold mt-1">Step {current.n}: {current.label}</div>
        <p className="opacity-90 mt-1 text-sm">{current.blurb}</p>
        <Link to={current.to} className="mt-4 inline-flex rounded-md bg-white text-primary px-5 py-2.5 font-semibold hover:bg-white/90">
          Continue
        </Link>
      </div>

      <div className="mt-8 space-y-2">
        {loading && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
        {!loading && JOURNEY.map((s) => {
          const isDone = done.has(s.n);
          return (
            <Link
              key={s.n}
              to={s.to}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary transition"
            >
              {isDone ? <CheckCircle2 className="w-5 h-5 text-primary shrink-0" /> : <Circle className="w-5 h-5 text-muted-foreground shrink-0" />}
              <div className="min-w-0">
                <div className="font-medium">Step {s.n}: {s.label}</div>
                <div className="text-sm text-muted-foreground truncate">{s.blurb}</div>
              </div>
              <div className="ml-auto text-xs text-muted-foreground shrink-0">
                {isDone ? "Complete" : started.has(s.n) ? "In progress" : "Not started"}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 font-semibold"><ShieldCheck className="w-5 h-5 text-primary" /> What we store</div>
        <ul className="mt-3 text-sm text-muted-foreground list-disc pl-5 space-y-1">
          <li>Your first name and email (for sign-in)</li>
          <li>Which of the 7 steps you've started or completed, and your chosen pathway category</li>
          <li><strong className="text-foreground">Nothing else.</strong> Resume content, cover letters, assessment answers and interview transcripts live only in your browser.</li>
        </ul>
      </div>

      <div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/5 p-6">
        <div className="font-semibold text-destructive">Delete my account</div>
        <p className="text-sm text-muted-foreground mt-1">
          This permanently removes your login, your first name, and your progress. It cannot be undone.
        </p>
        <input
          className="mt-3 w-full max-w-sm rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder='Type DELETE to confirm'
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <button
          onClick={removeAccount}
          disabled={confirm !== "DELETE" || busy}
          className="mt-3 inline-flex items-center gap-2 rounded-md bg-destructive text-destructive-foreground px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Permanently delete
        </button>
      </div>
    </div>
  );
}
