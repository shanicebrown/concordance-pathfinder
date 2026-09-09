import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { emailDocument } from "@/lib/email.functions";
import { Loader2, Mail } from "lucide-react";

/**
 * "Email this to me" — sits beside every download button.
 *
 * KIOSK RULE: the address lives in this component's state only while the
 * participant is typing it, and is wiped the moment the send finishes.
 */
export function EmailArtifact({
  filename,
  subject,
  buildPdfBase64,
  label = "Email this to me",
}: {
  filename: string;
  subject: string;
  /** Produces the same PDF the download button produces. */
  buildPdfBase64: () => string;
  label?: string;
}) {
  const send = useServerFn(emailDocument);
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError(null);
    try {
      const res = await send({ data: { to, subject, filename, pdfBase64: buildPdfBase64(), intro: subject } });
      if (res.ok) {
        setTo(""); // address discarded the moment it is no longer needed
        setState("sent");
      } else {
        setError(res.error);
        setState("error");
      }
    } catch {
      setError("We couldn't send that email just now. Please download the file instead.");
      setState("error");
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[44px] items-center gap-2 border border-input bg-background px-4 text-sm font-medium"
      >
        <Mail className="h-4 w-4" /> {label}
      </button>
    );
  }

  return (
    <form onSubmit={go} className="w-full border border-border bg-card p-4">
      <label htmlFor={`email-${filename}`} className="block text-sm font-medium">
        Your email address
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id={`email-${filename}`}
          type="email"
          required
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            if (state !== "idle") setState("idle");
          }}
          className="min-h-[48px] flex-1 min-w-[220px] border border-input bg-background px-3 text-sm"
        />
        <button
          type="submit"
          disabled={state === "sending" || !to.includes("@")}
          className="inline-flex min-h-[48px] items-center gap-2 bg-cta px-5 text-sm font-medium disabled:opacity-50"
        >
          {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
          {state === "sending" ? "Sending…" : "Send it"}
        </button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">We use your email to send this one document. We don't save it.</p>
      {state === "sent" && (
        <p className="mt-3 border-l-4 border-primary bg-secondary p-3 text-sm font-medium">
          Sent. Check your inbox — the file is attached. We've already forgotten your address.
        </p>
      )}
      {state === "error" && error && (
        <p className="mt-3 border-l-4 border-destructive bg-destructive/5 p-3 text-sm">{error} Your download button still works.</p>
      )}
    </form>
  );
}
