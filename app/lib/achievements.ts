import { buildDailyActivity, type ActivitySubmission } from "./daily-activity";

export function getAchievements(
  submissions: ActivitySubmission[],
  now = new Date(),
) {
  const {
    totalQuizzes,
    activeDays,
    longestStreak,
    currentStreak,
    peakDay,
    points,
  } = buildDailyActivity(submissions, "all", now);
  const today = points.at(-1)?.count ?? 0;
  const badges = [
    {
      name: "First steps",
      description: "Finish a quiz",
      goal: 1,
      best: totalQuizzes,
    },
    {
      name: "On target",
      description: "Finish 3 in a day",
      goal: 3,
      best: peakDay?.count ?? 0,
      current: today,
    },
    {
      name: "Regular",
      description: "30 active days",
      goal: 30,
      best: activeDays,
    },
    {
      name: "Centurion",
      description: "Finish 100 quizzes",
      goal: 100,
      best: totalQuizzes,
    },
    {
      name: "On fire",
      description: "7-day streak",
      goal: 7,
      best: longestStreak,
      current: currentStreak,
    },
    {
      name: "Marathon",
      description: "200 active days",
      goal: 200,
      best: activeDays,
    },
  ] as const;

  // A broken streak or a new day resets progress only for unearned badges.
  const collection = badges.map((badge) => {
    const earned = badge.best >= badge.goal;
    const progress = earned
      ? badge.goal
      : "current" in badge
        ? badge.current
        : badge.best;
    return { ...badge, earned, progress };
  });
  const locked = collection.filter((badge) => !badge.earned);
  const next = locked.sort(
    (a, b) => b.progress / b.goal - a.progress / a.goal,
  )[0];
  return {
    collection,
    next,
    practicedToday: today > 0,
    earnedCount: collection.length - locked.length,
  };
}
