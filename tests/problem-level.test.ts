import { expect, test } from "bun:test";
import { problemLevel } from "../app/lib/problem-level";

test("library separates unrated quizzes from difficulty bands", () => {
  expect([0, 1299, 1300, 1500, 1899, 1900].map(problemLevel)).toEqual([
    "Unrated",
    "Warm-up",
    "Practice",
    "Unrated",
    "Practice",
    "Challenge",
  ]);
});
