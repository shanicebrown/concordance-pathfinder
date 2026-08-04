import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type Participant = {
  id: string;
  email: string;
  firstName: string | null;
  joinedAt: string;
  lastActive: string | null;
  category: string | null;
  completed: number[];
  inProgress: number[];
};

/**
 * Admin-only roster of participants and their 7-step journey progress.
 * PRIVACY: only step numbers/status/pathway category are exposed — never
 * resume text, cover letters, assessment answers or interview transcripts
 * (those never leave the participant's browser).
 */
export const listParticipants = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Participant[]> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (listErr) throw new Error(listErr.message);

    const [{ data: profiles }, { data: progress }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, first_name"),
      supabaseAdmin.from("journey_progress").select("user_id, step_number, status, category, updated_at"),
    ]);

    const names = new Map((profiles ?? []).map((p) => [p.id, p.first_name]));

    return list.users
      .map((u) => {
        const rows = (progress ?? []).filter((r) => r.user_id === u.id);
        const lastActive = rows.reduce<string | null>(
          (acc, r) => (!acc || r.updated_at > acc ? r.updated_at : acc),
          null,
        );
        return {
          id: u.id,
          email: u.email ?? "—",
          firstName: names.get(u.id) ?? null,
          joinedAt: u.created_at,
          lastActive,
          category: rows.find((r) => r.category)?.category ?? null,
          completed: rows.filter((r) => r.status === "complete").map((r) => r.step_number).sort((a, b) => a - b),
          inProgress: rows.filter((r) => r.status !== "complete").map((r) => r.step_number).sort((a, b) => a - b),
        };
      })
      .sort((a, b) => (b.lastActive ?? "").localeCompare(a.lastActive ?? ""));
  });