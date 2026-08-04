import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Loader2, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Concordance Career Navigator" },
      { name: "description", content: "Create a free Concordance account to save your place in the 7-step career journey." },
      { property: "og:title", content: "Sign in — Concordance Career Navigator" },
      { property: "og:description", content: "Save your progress through the 7-step career journey." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) void navigate({ to: "/dashboard", replace: true });
  }, [loading, user, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/dashboard",
            data: { first_name: firstName },
          },
        });
        if (error) throw error;
        if (data.session?.user) {
          await supabase.from("profiles").upsert({ id: data.session.user.id, first_name: firstName });
          void navigate({ to: "/dashboard" });
        } else {
          setMsg("Check your email to confirm your account, then come back and sign in.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          const { data: prof } = await supabase.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
          if (!prof) {
            await supabase.from("profiles").upsert({
              id: data.user.id,
              first_name: (data.user.user_metadata as { first_name?: string })?.first_name ?? null,
            });
          }
          void navigate({ to: "/dashboard" });
        }
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Your account saves only your first name and which step you're on. Your resume, letters and interview answers stay on your device.
      </p>

      <form onSubmit={submit} className="mt-6 bg-card border border-border rounded-xl p-6 space-y-4">
        {mode === "signup" && (
          <div>
            <label className="text-sm font-medium block mb-1">First name</label>
            <input className={inp} value={firstName} onChange={(e) => setFirstName(e.target.value)} required placeholder="Marcus" />
          </div>
        )}
        <div>
          <label className="text-sm font-medium block mb-1">Email</label>
          <input type="email" className={inp} value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Password</label>
          <input type="password" className={inp} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </div>

        {err && <p className="text-sm text-destructive">{err}</p>}
        {msg && <p className="text-sm text-primary">{msg}</p>}

        <button disabled={busy} className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-3 font-medium hover:opacity-90 disabled:opacity-50">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "signup" ? "Create account" : "Sign in"}
        </button>

        <button
          type="button"
          onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setErr(null); setMsg(null); }}
          className="w-full text-sm text-primary hover:underline"
        >
          {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
      </form>

      <div className="mt-6 flex items-start gap-3 text-xs text-muted-foreground">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <p>
          We never store your resume content, cover letters, assessment answers, or interview transcripts. You can{" "}
          <Link to="/dashboard" className="text-primary hover:underline">delete your account</Link> at any time and everything is gone.
        </p>
      </div>
    </div>
  );
}

const inp = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
