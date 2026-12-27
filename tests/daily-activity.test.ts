import { expect, test } from "bun:test";
import { buildDailyActivity } from "../app/lib/daily-activity";

const now = new Date("2026-03-10T15:00:00");

function sub(localDateTime: string) {
  return { submittedAt: new Date(localDateTime).toISOString() };
}

test("fills zero-activity days for fixed range and aggregates counts per day", () => {
  const result = buildDailyActivity(
    [
      sub("2026-03-10T09:00:00"),
      sub("2026-03-10T14:00:00"),
      sub("2026-03-08T20:00:00"),
      sub("2026-02-01T10:00:00"), // outside 7d window
    ],
    "7d",
    now,
  );

  expect(result.points).toHaveLength(7);
  expect(result.points[0]).toEqual({ date: "2026-03-04", count: 0 });
  expect(result.points[4]).toEqual({ date: "2026-03-08", count: 1 });
  expect(result.points[5]).toEqual({ date: "2026-03-09", count: 0 });
  expect(result.points[6]).toEqual({ date: "2026-03-10", count: 2 });
  expect(result.totalQuizzes).toBe(3);
  expect(result.activeDays).toBe(2);
  expect(result.currentStreak).toBe(1);
  expect(result.longestStreak).toBe(1);
  expect(result.peakDay).toEqual({ date: "2026-03-10", count: 2 });
});

test("computes streaks ending yesterday and across multiple days", () => {
  const result = buildDailyActivity(
    [
      sub("2026-03-09T10:00:00"),
      sub("2026-03-08T10:00:00"),
      sub("2026-03-07T10:00:00"),
      sub("2026-03-05T10:00:00"),
    ],
    "7d",
    now,
  );

  expect(result.currentStreak).toBe(3);
  expect(result.longestStreak).toBe(3);
  expect(result.activeDays).toBe(4);
});

test("returns empty summary for all range with no submissions", () => {
  const result = buildDailyActivity([], "all", now);
  expect(result.points).toEqual([]);
  expect(result.totalQuizzes).toBe(0);
  expect(result.currentStreak).toBe(0);
  expect(result.longestStreak).toBe(0);
  expect(result.peakDay).toBeNull();
});

test("all range spans from first submission date through today", () => {
  const result = buildDailyActivity(
    [sub("2026-03-06T08:00:00"), sub("2026-03-08T08:00:00")],
    "all",
    now,
  );

  expect(result.points.map((p) => p.date)).toEqual([
    "2026-03-06",
    "2026-03-07",
    "2026-03-08",
    "2026-03-09",
    "2026-03-10",
  ]);
  expect(result.points.map((p) => p.count)).toEqual([1, 0, 1, 0, 0]);
  expect(result.totalQuizzes).toBe(2);
});

test("calendar includes exactly 365 local days through today", () => {
  const result = buildDailyActivity(
    [
      sub("2025-03-10T23:59:00"),
      sub("2025-03-11T00:00:00"),
      sub("2026-03-10T10:00:00"),
      sub("2026-03-11T10:00:00"),
    ],
    "365d",
    now,
  );
  expect(result.points).toHaveLength(365);
  expect(result.activeDays).toBe(2);
  expect(result.points[0]).toEqual({ date: "2025-03-11", count: 1 });
  expect(result.points[364]).toEqual({ date: "2026-03-10", count: 1 });
});
