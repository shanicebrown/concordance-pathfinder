import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Sends one document to one address and forgets the address immediately.
 *
 * KIOSK RULE: the email address is used for this single send and nothing else.
 * It is never written to a database, never logged, never sent to analytics.
 * Errors are reported without echoing the address back.
 */
export const emailDocument = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        to: z.string().email().max(160),
        subject: z.string().min(1).max(160),
        filename: z.string().min(1).max(80),
        /** base64 PDF — the same bytes the download button produces. */
        pdfBase64: z.string().min(1).max(12_000_000),
        intro: z.string().max(400).default(""),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const resendKey = process.env["RESEND_API_KEY"];
    if (!lovableKey || !resendKey) {
      return { ok: false, error: "Email isn't set up on this computer yet. Use the download button instead." };
    }

    const from = process.env["EMAIL_FROM"] || "Concordance Career Navigator <onboarding@resend.dev>";

    try {
      const res = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": resendKey,
        },
        body: JSON.stringify({
          from,
          to: [data.to],
          subject: data.subject,
          html: `<p>${escapeHtml(data.intro || "Here's the document you asked us to send.")}</p><p>It's attached as a PDF. Concordance did not save your email address — this was a one-time send.</p>`,
          attachments: [{ filename: data.filename, content: data.pdfBase64 }],
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        // Status and provider text only — never the recipient address.
        console.error(`Email send failed [${res.status}]: ${body}`);
        return { ok: false, error: "We couldn't send that email just now. Please download the file instead." };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "We couldn't reach the email service. Please download the file instead." };
    }
  });

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
