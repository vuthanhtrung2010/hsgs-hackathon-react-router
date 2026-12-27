import {
  eachDayOfInterval,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  subDays,
} from "date-fns";
import { getAchievements } from "./achievements";
import { buildDailyActivity, type ActivitySubmission } from "./daily-activity";

export function groupByMonth(
  submissions: ActivitySubmission[],
  now = new Date(),
) {
  const months = new Map<string, ActivitySubmission[]>();
  for (const submission of submissions) {
    const date = new Date(submission.submittedAt);
    if (isNaN(date.getTime()) || date > now) continue;
    const key = format(date, "yyyy-MM");
    if (!months.has(key)) months.set(key, []);
    months.get(key)!.push(submission);
  }
  return months;
}

export function monthlyRecap(
  months: ReturnType<typeof groupByMonth>,
  month: string,
) {
  const start = startOfMonth(parseISO(month));
  const end = endOfMonth(start);
  const current = months.get(month) ?? [];
  const earlier = [...months].flatMap(([key, entries]) =>
    key < month ? entries : [],
  );
  const before = getAchievements(earlier, subDays(start, 1));
  const after = getAchievements([...earlier, ...current], end);
  const activity = buildDailyActivity(current, "all", end);
  const counts = new Map(
    activity.points.map((point) => [point.date, point.count]),
  );
  return {
    title: format(start, "MMMM yyyy"),
    quizzes: activity.totalQuizzes,
    activeDays: activity.activeDays,
    streak: activity.longestStreak,
    badges: after.earnedCount - before.earnedCount,
    daily: eachDayOfInterval({ start, end }).map(
      (day) => counts.get(format(day, "yyyy-MM-dd")) ?? 0,
    ),
  };
}
