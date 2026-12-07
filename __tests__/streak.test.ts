import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateStreak } from "../features/gamification/services/streak";

test("deduplicates completions and uses the WITA calendar at midnight", () => {
  const streak = calculateStreak([
    "2026-12-06T15:59:00Z",
    "2026-12-06T16:00:00Z",
    "2026-12-06T16:01:00Z",
  ], new Date("2026-12-06T16:02:00Z"));

  assert.equal(streak.currentStreak, 2);
  assert.equal(streak.longestStreak, 2);
  assert.equal(streak.lastActiveDate, "2026-12-07");
  assert.equal(streak.todayIndex, 0);
  assert.equal(streak.isStreakActiveToday, true);
  assert.deepEqual(streak.activeDaysOfWeek, [true, false, false, false, false, false, false]);
});

test("keeps yesterday's streak until the day ends and retains the record afterward", () => {
  const dates = ["2026-12-05T16:00:00Z", "2026-12-06T16:00:00Z", "invalid", "2027-01-01T00:00:00Z"];
  const yesterday = calculateStreak(dates, new Date("2026-12-08T15:59:00Z"));
  const expired = calculateStreak(dates, new Date("2026-12-08T16:00:00Z"));

  assert.equal(yesterday.currentStreak, 2);
  assert.equal(yesterday.isStreakActiveToday, false);
  assert.equal(expired.currentStreak, 0);
  assert.equal(expired.longestStreak, 2);
  assert.equal(calculateStreak([], new Date("2026-12-08T16:00:00Z")).longestStreak, 0);
});
