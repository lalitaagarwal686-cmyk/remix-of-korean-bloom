import { supabase } from "@/integrations/supabase/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const progress = () => (supabase as any).from("vocabulary_progress");

const GAP_DAYS = [0, 0, 1, 2, 4, 8, 16];

/**
 * Saves how a learner did on a word (Leitner boxes 1-6) so it can come back for review.
 * Does nothing for visitors who are not logged in, and never throws.
 */
export async function saveProgress(entryId: string, correct: boolean) {
  try {
    const { data: session } = await supabase.auth.getSession();
    const userId = session.session?.user.id;
    if (!userId) return;
    const { data: row } = await progress()
      .select("box")
      .eq("user_id", userId)
      .eq("entry_id", entryId)
      .maybeSingle();
    const box = Math.min(6, Math.max(1, (row?.box ?? 1) + (correct ? 1 : -1)));
    await progress().upsert(
      {
        user_id: userId,
        entry_id: entryId,
        box,
        next_review: new Date(Date.now() + (GAP_DAYS[box] ?? 1) * 86_400_000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,entry_id" },
    );
  } catch (error) {
    console.error("Could not save vocabulary progress", error);
  }
}
