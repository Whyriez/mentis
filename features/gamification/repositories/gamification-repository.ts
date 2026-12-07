import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getLearnerProfile = cache(async (userId: string) => {
  if (userId === "guest") return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, daily_goal_minutes, total_xp")
    .eq("user_id", userId)
    .maybeSingle();

  return data;
});

export class GamificationRepository {
  /**
   * Award XP to user profile
   */
  async addXP(userId: string, amount: number): Promise<boolean> {
    try {
      const supabase = await createClient();
      const { error } = await supabase.rpc("increment_user_xp", {
        user_id: userId,
        xp_amount: amount,
      });

      return !error;
    } catch {
      return false;
    }
  }
}
