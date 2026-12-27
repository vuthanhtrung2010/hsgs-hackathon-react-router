import { expect, test } from "bun:test";
import { getAchievements } from "../app/lib/achievements";

const now = new Date(2026, 11, 27, 12);
const quiz = (daysAgo: number) => ({
  submittedAt: new Date(2026, 11, 27 - daysAgo, 10).toISOString(),
});

test("empty course starts with the first quiz", () => {
  const result = getAchievements([], now);
  expect(result.earnedCount).toBe(0);
  expect(result.next?.name).toBe("First steps");
});
test("daily and streak progress reset until earned", () => {
  const result = getAchievements([quiz(4), quiz(4), quiz(3), quiz(0)], now);
  expect(result.collection.find((b) => b.name === "On target")?.progress).toBe(
    1,
  );
  expect(result.collection.find((b) => b.name === "On fire")?.progress).toBe(1);
  expect(result.earnedCount).toBe(1);
});
test("completed milestones persist across gaps and calendar years", () => {
  const history = Array.from({ length: 200 }, (_, i) => quiz(i + 400));
  const result = getAchievements([...history, quiz(400), quiz(400)], now);
  expect(result.earnedCount).toBe(6);
  expect(result.next).toBeUndefined();
});

test("first unlock dates survive repeated milestones, gaps and reverse API ordering", () => {
  const history = Array.from({ length: 14 }, (_, i) => quiz(i + 10));
  const result = getAchievements(
    [quiz(0), quiz(0), quiz(0), ...history, quiz(23), quiz(23)],
    now,
  );
  expect(
    result.collection.find((b) => b.name === "First steps")?.earnedOn,
  ).toBe("2026-12-04");
  expect(result.collection.find((b) => b.name === "On target")?.earnedOn).toBe(
    "2026-12-04",
  );
  expect(result.collection.find((b) => b.name === "On fire")?.earnedOn).toBe(
    "2026-12-10",
  );
  expect(
    result.milestones
      .filter((e) => e.kind === "theme")
      .map((e) => [e.item.name, e.date]),
  ).toEqual([
    ["Volcano", "2026-12-17"],
    ["Cherry Blossom", "2026-12-13"],
  ]);
  expect(result.milestones.filter((e) => e.kind === "badge")).toHaveLength(3);
});
test("multiple attempts advance quiz milestones but count once toward active days", () => {
  const result = getAchievements(
    Array.from({ length: 100 }, () => quiz(4)),
    now,
  );
  expect(result.collection.find((b) => b.name === "Centurion")?.earnedOn).toBe(
    "2026-12-23",
  );
  expect(
    result.collection.find((b) => b.name === "Regular")?.earnedOn,
  ).toBeUndefined();
  expect(result.milestones.filter((e) => e.kind === "theme")).toHaveLength(2);
});
