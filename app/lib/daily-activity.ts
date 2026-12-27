import { format, addDays, startOfDay, parseISO, differenceInCalendarDays } from "date-fns";

export type ActivityRange = "7d" | "30d" | "90d" | "365d" | "all";

export interface ActivitySubmission {
  submittedAt: string;
  courseId?: string;
}

export interface DailyActivityPoint {
  date: string; // yyyy-MM-dd (local calendar day)
  count: number;
}

export interface DailyActivitySummary {
  points: DailyActivityPoint[];
  totalQuizzes: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  averagePerDay: number;
  peakDay: DailyActivityPoint | null;
}

const RANGE_DAYS: Record<Exclude<ActivityRange, "all">, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "365d": 365,
};

export function buildDailyActivity(
  submissions: ActivitySubmission[],
  range: ActivityRange = "30d",
  now: Date = new Date(),
): DailyActivitySummary {
  const counts = new Map<string, number>();

  for (const sub of submissions) {
    const parsed = new Date(sub.submittedAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const dayKey = format(parsed, "yyyy-MM-dd");
    counts.set(dayKey, (counts.get(dayKey) ?? 0) + 1);
  }

  const today = startOfDay(now);
  const todayKey = format(today, "yyyy-MM-dd");

  let startDate: Date;
  let endDate: Date = today;

  if (range === "all") {
    const allKeys = Array.from(counts.keys()).sort();
    if (allKeys.length === 0) {
      return {
        points: [],
        totalQuizzes: 0,
        activeDays: 0,
        currentStreak: 0,
        longestStreak: 0,
        averagePerDay: 0,
        peakDay: null,
      };
    }
    startDate = startOfDay(parseISO(allKeys[0]!));
    const lastKeyDate = startOfDay(parseISO(allKeys[allKeys.length - 1]!));
    if (lastKeyDate > endDate) {
      endDate = lastKeyDate;
    }
  } else {
    const days = RANGE_DAYS[range];
    startDate = addDays(today, -(days - 1));
  }

  const totalDays = Math.max(1, differenceInCalendarDays(endDate, startDate) + 1);
  const points: DailyActivityPoint[] = [];
  let totalQuizzes = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let runningStreak = 0;
  let peakDay: DailyActivityPoint | null = null;

  for (let i = 0; i < totalDays; i++) {
    const day = addDays(startDate, i);
    const key = format(day, "yyyy-MM-dd");
    const count = counts.get(key) ?? 0;
    const point = { date: key, count };
    points.push(point);
    totalQuizzes += count;

    if (count > 0) {
      activeDays += 1;
      runningStreak += 1;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
      if (!peakDay || count >= peakDay.count) {
        peakDay = point;
      }
    } else {
      runningStreak = 0;
    }
  }

  // Compute current streak across all submissions (ending today or yesterday).
  let currentStreak = 0;
  const yesterdayKey = format(addDays(today, -1), "yyyy-MM-dd");
  let cursor: Date | null = null;
  if ((counts.get(todayKey) ?? 0) > 0) {
    cursor = today;
  } else if ((counts.get(yesterdayKey) ?? 0) > 0) {
    cursor = addDays(today, -1);
  }

  while (cursor) {
    const key = format(cursor, "yyyy-MM-dd");
    if ((counts.get(key) ?? 0) > 0) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return {
    points,
    totalQuizzes,
    activeDays,
    currentStreak,
    longestStreak,
    averagePerDay: totalQuizzes / totalDays,
    peakDay,
  };
}
