import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { purgeStats, purgeUserByEmail } from "@/lib/account.functions";
import { Loader2, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/purge")({
  head: () => ({
    meta: [
      { title: "Data Purge Tool — Concordance Admin" },
      { name: "description", content: "Administrator tool to permanently remove a participant's stored account data." },
      { property: "og:title", content: "Data Purge Tool — Concordance Admin" },
      { property: "og:description", content: "Administrator tool to permanently remove stored account data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const stats = useServerFn(purgeStats);
  const purge = useServerFn(purgeUserByEmail);
  const [counts, setCounts] = useState<{ profiles: number; progressRows: number } | null>(null);
  const [denied, setDenied] = useState(false);
  const [email, setEmail] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    stats({}).then(setCounts).catch(() => setDenied(true));
  }, [stats]);

  async function run() {
    setBusy(true);
    setResult(null);
    try {
      const r = await purge({ data: { email } });
      setResult(r.message ?? "Done.");
      setConfirm("");
      setCounts(await stats({}));
    } catch (e) {
      setResult((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (denied) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShieldAlert className="w-10 h-10 text-destructive mx-auto" />
        <h1 className="text-2xl font-bold mt-4">Administrators only</h1>
        <p className="text-muted-foreground mt-2">This account does not have admin access.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Data Purge Tool</h1>
      <p className="text-muted-foreground mt-2">
        Permanently deletes a participant's login, first name, and step progress. Nothing else is stored, so this removes every trace.
      </p>

      <div className="mt-6 grid sm:grid-cols-2 gap-4">
        <Stat label="Accounts stored" value={counts?.profiles} />
        <Stat label="Progress rows stored" value={counts?.progressRows} />
      </div>

      <div className="mt-8 rounded-xl border border-destructive/40 bg-destructive/5 p-6 space-y-3">
        <label className="text-sm font-medium block">Participant email</label>
        <input className={inp} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="participant@example.org" />
        <label className="text-sm font-medium block">Type PURGE to confirm</label>
        <input className={inp} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button
          onClick={run}
          disabled={busy || confirm !== "PURGE" || !email.includes("@")}
          className="inline-flex items-center gap-2 rounded-md bg-destructive text-destructive-foreground px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} Purge all data
        </button>
        {result && <p className="text-sm">{result}</p>}
      </div>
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

const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
