import type { DailyStreakData } from "../types";

const dayLength = 86_400_000;
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar", year: "numeric", month: "2-digit", day: "2-digit" });

function calendarDay(date: Date) {
  const parts = calendar.formatToParts(date);
  const value = (type: "year" | "month" | "day") => Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(value("year"), value("month") - 1, value("day")) / dayLength;
}

export function calculateStreak(completions: string[], now = new Date()): DailyStreakData {
  const today = calendarDay(now);
  const todayIndex = (new Date(today * dayLength).getUTCDay() + 6) % 7;
  const activeDays = new Set<number>();
  for (const completion of completions) {
    const date = new Date(completion);
    if (!Number.isFinite(date.getTime()) || date > now) continue;
    activeDays.add(calendarDay(date));
  }
  const sorted = [...activeDays].sort((left, right) => left - right);
  let previous = -Infinity;
  let run = 0;
  let longestStreak = 0;
  for (const day of sorted) {
    run = day === previous + 1 ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    previous = day;
  }
  const currentStreak = previous >= today - 1 ? run : 0;
  return {
    currentStreak,
    longestStreak,
    lastActiveDate: sorted.length ? new Date(previous * dayLength).toISOString().slice(0, 10) : "None",
    isStreakActiveToday: activeDays.has(today),
    activeDaysOfWeek: Array.from({ length: 7 }, (_, day) => activeDays.has(today - todayIndex + day)),
    todayIndex,
    milestones: [
      { days: 7, reached: currentStreak >= 7, title: "7-Day Habit Starter" },
      { days: 30, reached: currentStreak >= 30, title: "30-Day Speed Demon" },
      { days: 100, reached: currentStreak >= 100, title: "100-Day Math Master" },
    ],
  };
}
