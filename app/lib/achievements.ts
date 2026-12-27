import { buildDailyActivity, type ActivitySubmission } from "./daily-activity";
import { themes } from "./profile-themes";

const badges = [
  {
    name: "First steps",
    description: "Finish a quiz",
    goal: 1,
    metric: "totalQuizzes",
  },
  {
    name: "On target",
    description: "Finish 3 in a day",
    goal: 3,
    metric: "daily",
  },
  {
    name: "Regular",
    description: "30 active days",
    goal: 30,
    metric: "activeDays",
  },
  {
    name: "Centurion",
    description: "Finish 100 quizzes",
    goal: 100,
    metric: "totalQuizzes",
  },
  {
    name: "On fire",
    description: "7-day streak",
    goal: 7,
    metric: "longestStreak",
  },
  {
    name: "Marathon",
    description: "200 active days",
    goal: 200,
    metric: "activeDays",
  },
] as const;

export type Milestone = { date: string } & (
  | { kind: "badge"; item: (typeof badges)[number] }
  | { kind: "theme"; item: (typeof themes)[number] }
);

export function getAchievements(
  submissions: ActivitySubmission[],
  now = new Date(),
) {
  const { currentStreak, points } = buildDailyActivity(submissions, "all", now);
  const stats = { totalQuizzes: 0, activeDays: 0, daily: 0, longestStreak: 0 };
  const earnedDates = new Map<string, string>();
  const milestones: Milestone[] = [];
  // Points include the empty days between attempts, so a gap breaks a streak.
  for (const { date, count } of points) {
    stats.daily = count;
    if (!count) {
      stats.longestStreak = 0;
      continue;
    }
    stats.totalQuizzes += count;
    stats.activeDays++;
    stats.longestStreak++;
    for (const item of badges) {
      if (!earnedDates.has(item.name) && stats[item.metric] >= item.goal) {
        earnedDates.set(item.name, date);
        milestones.push({ kind: "badge", item, date });
      }
    }
    for (const item of themes) {
      if (
        item.goal &&
        !earnedDates.has(item.name) &&
        stats[item.metric] >= item.goal
      ) {
        earnedDates.set(item.name, date);
        milestones.push({ kind: "theme", item, date });
      }
    }
  }
  const collection = badges.map((badge) => {
    const earnedOn = earnedDates.get(badge.name);
    const current =
      badge.metric === "longestStreak" ? currentStreak : stats[badge.metric];
    return {
      ...badge,
      earnedOn,
      earned: !!earnedOn,
      progress: earnedOn ? badge.goal : current,
    };
  });
  const locked = collection.filter((badge) => !badge.earned);
  const next = locked.sort(
    (a, b) => b.progress / b.goal - a.progress / a.goal,
  )[0];
  return {
    collection,
    next,
    practicedToday: stats.daily > 0,
    earnedCount: collection.length - locked.length,
    milestones: milestones.reverse(),
  };
}
