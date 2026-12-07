import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { calculateStreak } from "../services/streak";

export const getUserStreak = cache(async (userId: string) => {
  if (userId === "guest") return calculateStreak([]);

  const supabase = await createClient();
  const pageSize = 500;
  const completions: string[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("finished_at")
      .eq("user_id", userId)
      .not("finished_at", "is", null)
      .gt("total_questions", 0)
      .order("finished_at")
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (error || !data) return null;
    for (const row of data) if (row.finished_at) completions.push(row.finished_at);
    if (data.length < pageSize) return calculateStreak(completions);
  }
});
