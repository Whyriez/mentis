"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { GamificationRepository } from "@/features/gamification/repositories/gamification-repository";

const gamificationRepo = new GamificationRepository();
const completion = z.object({
  id: z.string().uuid(),
  totalAnswered: z.number().int().nonnegative().max(10_000),
  accuracyPercent: z.number().min(0).max(100),
  columnCount: z.number().int().positive().max(100),
});

export async function submitKraepelinAttemptAction(payload: z.input<typeof completion>): Promise<{ success: boolean; earnedXP: number; saved?: boolean }> {
  try {
    const parsed = completion.safeParse(payload);
    if (!parsed.success) return { success: false, earnedXP: 0 };
    const { id, totalAnswered, accuracyPercent, columnCount } = parsed.data;
    if (!totalAnswered) return { success: true, earnedXP: 0 };

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (!user) {
      return { success: !authError || authError.name === "AuthSessionMissingError", earnedXP: 0, saved: false };
    }

    const { data: moduleData } = await supabase
      .from("modules")
      .select("id")
      .order("order_index")
      .limit(1)
      .maybeSingle();
    if (!moduleData) return { success: false, earnedXP: 0 };

    const finishedAt = Date.now();
    const { data: inserted, error } = await supabase.from("quiz_attempts").upsert({
      id,
      user_id: user.id,
      module_id: moduleData.id,
      total_questions: totalAnswered,
      score: Math.round(accuracyPercent),
      started_at: new Date(finishedAt - columnCount * 30_000).toISOString(),
      finished_at: new Date(finishedAt).toISOString(),
    }, { onConflict: "id", ignoreDuplicates: true }).select("id").maybeSingle();
    if (error) return { success: false, earnedXP: 0 };

    const earnedXP = Math.min(150, 40 + columnCount * 5 + (accuracyPercent >= 90 ? 25 : 10));
    const awarded = inserted ? await gamificationRepo.addXP(user.id, earnedXP) : false;
    revalidatePath("/(dashboard)", "layout");
    return { success: true, saved: true, earnedXP: awarded ? earnedXP : 0 };
  } catch {
    return { success: false, earnedXP: 0 };
  }
}
