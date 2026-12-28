import { expect, test } from "bun:test";
import { compareDifficulty, problemLevel } from "../app/lib/problem-level";

test("difficulty uses the signed score gap, including typical scores and missing data", () => {
  expect([-5, -4.9, 0, 4.9, 5, null, undefined, NaN].map(problemLevel)).toEqual(
    [
      "Warm-up",
      "Practice",
      "Practice",
      "Practice",
      "Challenge",
      "Unrated",
      "Unrated",
      "Unrated",
    ],
  );
});

test("difficulty sorts unrated problems last in both directions", () => {
  for (const order of ["asc", "desc"] as const) {
    expect(
      [null, 7, 0, -6].sort((a, b) => compareDifficulty(a, b, order)),
    ).toEqual(order === "asc" ? [-6, 0, 7, null] : [7, 0, -6, null]);
  }
});
