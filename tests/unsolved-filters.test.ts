import { expect, test } from "bun:test";
import {
  defaultUnsolvedFilters,
  filterUnsolvedExercises,
  matchesTopics,
} from "../app/lib/unsolved-filters";

const exercises = [
  {
    quizId: "101",
    quizName: "Vectors Basics",
    courseId: "A",
    types: ["Math", "Geometry"],
  },
  {
    quizId: "102",
    quizName: "Linear Algebra",
    courseId: "A",
    types: ["Math", "Algebra"],
  },
  {
    quizId: "201",
    quizName: "Reading Passage 1",
    courseId: "B",
    types: ["Reading", "Environment"],
  },
];

function matches(filters: Partial<typeof defaultUnsolvedFilters>) {
  return filterUnsolvedExercises(exercises, {
    ...defaultUnsolvedFilters,
    ...filters,
  }).map((e) => e.quizId);
}

test("returns all exercises with default filters", () => {
  expect(matches({})).toEqual(["101", "102", "201"]);
});

test("filters by search query matching quiz name or ID", () => {
  expect(matches({ query: " linear " })).toEqual(["102"]);
  expect(matches({ query: "201" })).toEqual(["201"]);
  expect(matches({ query: "nonexistent" })).toEqual([]);
});

test("filters by course", () => {
  expect(matches({ course: "A" })).toEqual(["101", "102"]);
  expect(matches({ course: "B" })).toEqual(["201"]);
});

test("filters by topics (matches any selected topic by default)", () => {
  expect(matches({ topics: ["Algebra"] })).toEqual(["102"]);
  expect(matches({ topics: ["Geometry", "Reading"] })).toEqual(["101", "201"]);
});

test("filters by topics with AND mode (matches all selected topics)", () => {
  expect(
    matches({ topics: ["Math", "Geometry"], topicMode: "all" }),
  ).toEqual(["101"]);
  expect(
    matches({ topics: ["Math", "Reading"], topicMode: "all" }),
  ).toEqual([]);
  expect(matches({ topics: ["Math"], topicMode: "all" })).toEqual([
    "101",
    "102",
  ]);
  expect(matchesTopics(["A", "B"], ["A", "B"], "all")).toBe(true);
  expect(matchesTopics(["A"], ["A", "B"], "all")).toBe(false);
  expect(matchesTopics(["A"], [], "all")).toBe(true);
});

test("combines query, course, and topics", () => {
  expect(
    matches({ query: "10", course: "A", topics: ["Geometry"] }),
  ).toEqual(["101"]);
  expect(
    matches({ query: "reading", course: "A", topics: ["Reading"] }),
  ).toEqual([]);
});
