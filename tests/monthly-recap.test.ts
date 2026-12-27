import { expect, test } from "bun:test";
import { groupByMonth, monthlyRecap } from "../app/lib/monthly-recap";

test("monthly streak stays inside the month while new badges include carryover streaks", () => {
  const months = groupByMonth(
    Array.from({ length: 7 }, (_, i) => ({
      submittedAt: new Date(2024, 0, 28 + i, 12).toISOString(),
    })),
  );
  const feb = monthlyRecap(months, "2024-02");
  expect(feb.daily).toHaveLength(29);
  expect(feb.streak).toBe(3);
  expect(feb.badges).toBe(1);
  expect(feb.daily.slice(0, 4)).toEqual([1, 1, 1, 0]);
});
test("groups local submissions by month and excludes future or invalid entries", () => {
  const months = groupByMonth(
    [
      "2025-12-31T23:59",
      "2026-01-01T00:00",
      "2026-01-01T01:00",
      "2026-01-03",
      "invalid",
    ].map((submittedAt) => ({ submittedAt })),
    new Date(2026, 0, 2),
  );
  expect([...months.keys()]).toEqual(["2025-12", "2026-01"]);
  expect(monthlyRecap(months, "2026-01")).toMatchObject({
    activeDays: 1,
    quizzes: 2,
    badges: 0,
  });
});
