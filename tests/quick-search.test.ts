import { expect, test } from "bun:test";
import {
  problemKey,
  searchProblems,
  searchTerms,
} from "../app/lib/quick-search";

const problem = {
  name: "Điện mặt trời",
  problemId: "42",
  rating: 1400,
  type: ["Energy"],
  course: {
    name: "Science",
    courseId: "1",
    canvasUrl: "https://example.org/courses/1/quizzes/42",
  },
};

test("matches Vietnamese names and words across fields in any order", () => {
  expect(searchTerms("  dang   ANH ")("Đặng Minh Ánh")).toBe(true);
  expect(
    searchProblems([problem], "ENERGY  dien science", new Set()).results,
  ).toEqual([problem]);
  expect(searchProblems([problem], "energy travel", new Set()).results).toEqual(
    [],
  );
});

test("saves only the selected course's exercise and does not duplicate it", () => {
  const other = { ...problem, course: { ...problem.course, courseId: "2" } };
  const saved = new Set([problemKey(problem)]);
  expect(searchProblems([problem, other], "42", saved)).toEqual({
    bookmarks: [problem],
    results: [other],
  });
  expect(searchProblems([], "", saved).bookmarks).toEqual([]);
});

test("ignores unusable links, even for saved exercises", () => {
  for (const canvasUrl of [
    "#",
    "/ranking/private",
    "javascript:void(0)",
    "https://",
  ]) {
    const invalid = { ...problem, course: { ...problem.course, canvasUrl } };
    expect(
      searchProblems([invalid], "", new Set([problemKey(invalid)])),
    ).toEqual({ bookmarks: [], results: [] });
  }
});
