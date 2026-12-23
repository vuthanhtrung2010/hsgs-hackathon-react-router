import { expect, test } from "bun:test";
import {
  defaultFilters,
  filterSubmissions,
} from "../app/lib/submission-filters";

const submissions = [
  "2026-03-01T23:59:59",
  "2026-03-02T00:00:00",
  "2026-03-03T23:59:59",
  "2026-03-04T00:00:00",
].map((localTime, i) => ({
  submittedAt: new Date(localTime).toISOString(),
  quizName: i === 0 ? "Vectors" : "Linear algebra",
  quizId: String(100 + i),
  courseId: i === 2 ? "B" : "A",
}));

function matches(filters: Partial<typeof defaultFilters>) {
  return filterSubmissions(submissions, { ...defaultFilters, ...filters }).map(
    (s) => s.quizId,
  );
}

test("single day uses local midnight and excludes the next day", () => {
  expect(matches({ start: "2026-03-03" })).toEqual(["102"]);
});

test("date ranges include both days and support open ends", () => {
  const range = { range: true, start: "2026-03-02", end: "2026-03-03" };
  expect(matches(range)).toEqual(["101", "102"]);
  expect(matches({ ...range, start: "" })).toEqual(["100", "101", "102"]);
  expect(matches({ ...range, end: "" })).toEqual(["101", "102", "103"]);
  expect(matches({ ...range, start: "2026-03-04" })).toEqual([]);
});

test("quiz name or ID search combines with course and date", () => {
  expect(
    matches({ query: " LINEAR ", course: "A", range: true, end: "2026-03-03" }),
  ).toEqual(["101"]);
  expect(matches({ query: "102" })).toEqual(["102"]);
  expect(matches({ query: "102", course: "A" })).toEqual([]);
  expect(matches({})).toHaveLength(4);
});
