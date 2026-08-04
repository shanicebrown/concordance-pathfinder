import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Permanently deletes the signed-in user's login plus their stored first name and progress rows. */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;
    await supabaseAdmin.from("journey_progress").delete().eq("user_id", userId);
    await supabaseAdmin.from("profiles").delete().eq("id", userId);
    await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin-only: wipe every trace of a user by email address. */
export const purgeUserByEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ email: z.string().email() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (listErr) throw new Error(listErr.message);
    const target = list.users.find((u) => u.email?.toLowerCase() === data.email.toLowerCase());
    if (!target) return { ok: false, message: "No account found with that email." };

    await supabaseAdmin.from("journey_progress").delete().eq("user_id", target.id);
    await supabaseAdmin.from("profiles").delete().eq("id", target.id);
    await supabaseAdmin.from("user_roles").delete().eq("user_id", target.id);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(target.id);
    if (error) throw new Error(error.message);
    return { ok: true, message: `Purged all data for ${data.email}.` };
  });

/** Admin-only: count of stored rows, so an admin can verify how little is kept. */
export const purgeStats = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const p = await supabaseAdmin.from("profiles").select("id", { count: "exact", head: true });
    const g = await supabaseAdmin.from("journey_progress").select("id", { count: "exact", head: true });
    return { profiles: p.count ?? 0, progressRows: g.count ?? 0 };
  });
