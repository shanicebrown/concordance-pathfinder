import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { emailDocument } from "@/lib/email.functions";
import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";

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
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Mail className="h-4 w-4" /> {label}
      </Button>
    );
  }

  return (
    <Card asChild={false} pad="sm" className="w-full">
      <form onSubmit={go}>
        <div className="flex flex-wrap items-end gap-2">
          <TextField
            id={`email-${filename}`}
            label="Your email address"
            type="email"
            required
            value={to}
            className="min-w-[220px] flex-1"
            onChange={(e) => {
              setTo(e.target.value);
              if (state !== "idle") setState("idle");
            }}
          />
          <Button type="submit" disabled={state === "sending" || !to.includes("@")}>
            {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
            {state === "sending" ? "Sending…" : "Send it"}
          </Button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          We use your email to send this one document. We don't save it.
        </p>
        {state === "sent" && (
          <Callout variant="success" className="mt-3 text-sm">
            Sent. Check your inbox — the file is attached. We've already forgotten your address.
          </Callout>
        )}
        {state === "error" && error && (
          <Callout variant="error" className="mt-3 text-sm">
            {error} Your download button still works.
          </Callout>
        )}
      </form>
    </Card>
  );
}
