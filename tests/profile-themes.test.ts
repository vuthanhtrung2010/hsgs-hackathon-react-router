import { expect, test } from "bun:test";
import { unlockedThemes } from "../app/lib/profile-themes";

test("profile themes follow course milestones independently", () => {
  const ids = (
    activeDays: number,
    totalQuizzes: number,
    longestStreak: number,
  ) =>
    unlockedThemes({ activeDays, totalQuizzes, longestStreak }).map(
      (t) => t.id,
    );
  expect(ids(0, 0, 0)).toEqual(["meadow"]);
  expect(ids(10, 29, 9)).toEqual(["meadow", "cherry"]);
  expect(ids(3, 30, 2)).toEqual(["meadow", "ocean"]);
  expect(ids(14, 14, 14)).toEqual(["meadow", "cherry", "volcano"]);
  expect(ids(99, 100, 5).at(-1)).toBe("galaxy");
  expect(ids(150, 200, 7).at(-1)).toBe("alpine");
  expect(ids(365, 400, 15)).toHaveLength(7);
});
