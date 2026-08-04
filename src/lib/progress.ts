import { supabase } from "@/integrations/supabase/client";
import { JOURNEY } from "./journey";

export type ProgressRow = {
  step_number: number;
  step_key: string;
  status: string;
  category: string | null;
};

/**
 * PRIVACY: only the step number, its status, and an optional pathway category
 * are ever written here. Resume text, cover letters, assessment answers and
 * interview transcripts stay in client-side state and never leave the browser.
 */
export async function fetchProgress(userId: string): Promise<ProgressRow[]> {
  const { data } = await supabase
    .from("journey_progress")
    .select("step_number, step_key, status, category")
    .eq("user_id", userId)
    .order("step_number");
  return data ?? [];
}

export async function markStep(
  userId: string,
  stepNumber: number,
  status: "in_progress" | "complete",
  category?: string | null,
) {
  const step = JOURNEY.find((s) => s.n === stepNumber);
  if (!step) return;
  await supabase.from("journey_progress").upsert(
    {
      user_id: userId,
      step_number: stepNumber,
      step_key: step.key,
      status,
      category: category ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,step_number" },
  );
}
