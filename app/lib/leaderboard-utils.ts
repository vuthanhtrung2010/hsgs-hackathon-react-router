import type { RatingThresholds } from "./rating";

export type SortField = "name" | "rating" | "quizzes" | "debt" | "streak";
export type SortOrder = "asc" | "desc" | null;

export interface LeaderboardUser {
  id: string | number;
  name: string;
  shortName: string;
  course: {
    courseId?: number | string;
    courseName: string;
    rating: number;
    quizzesCompleted: number;
    debt: number;
    streak?: number;
    courseCompleted?: boolean;
    quote?: string | null;
    quoteAuthor?: string | null;
    showDebt?: boolean;
    showStreak?: boolean;
    customRatingThresholds?: boolean;
    ratingThresholds?: RatingThresholds;
  };
  [key: string]: any;
}

export function sortLeaderboardUsers<T extends LeaderboardUser>(
  users: T[],
  field: SortField,
  order: SortOrder,
): T[] {
  if (!field || !order) return users;

  return [...users].sort((a, b) => {
    let aValue: number | string;
    let bValue: number | string;

    switch (field) {
      case "name":
        aValue = a.name;
        bValue = b.name;
        if (typeof aValue === "string" && typeof bValue === "string") {
          return order === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }
        break;
      case "rating":
        aValue = a.course?.rating ?? 1500;
        bValue = b.course?.rating ?? 1500;

        // Treat default rating (1500) as 0 for sorting purposes
        const ratingA = aValue === 1500 ? 0 : aValue;
        const ratingB = bValue === 1500 ? 0 : bValue;

        const comparison = (ratingA as number) - (ratingB as number);
        return order === "asc" ? comparison : -comparison;
      case "quizzes":
        aValue = a.course?.quizzesCompleted ?? 0;
        bValue = b.course?.quizzesCompleted ?? 0;

        const quizComparison = (aValue as number) - (bValue as number);
        return order === "asc" ? quizComparison : -quizComparison;
      case "debt":
        aValue = a.course?.debt ?? 0;
        bValue = b.course?.debt ?? 0;

        const debtComparison = (aValue as number) - (bValue as number);
        return order === "asc" ? debtComparison : -debtComparison;
      case "streak":
        aValue = a.course?.courseCompleted ? -1 : (a.course?.streak ?? 0);
        bValue = b.course?.courseCompleted ? -1 : (b.course?.streak ?? 0);

        const streakComparison = (aValue as number) - (bValue as number);
        return order === "asc" ? streakComparison : -streakComparison;
      default:
        return 0;
    }

    return 0;
  });
}

// Assign positions after sorting, before search and pagination narrow the list.
export function rankLeaderboardUsers(
  users: LeaderboardUser[],
  field: SortField,
  order: SortOrder,
) {
  return sortLeaderboardUsers(users, field, order).map((user, index) => ({
    ...user,
    position: index + 1,
  }));
}

function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
}

export function filterLeaderboardUsers<T extends LeaderboardUser>(
  users: T[],
  query: string,
) {
  const text = normalizeSearch(query);
  if (!text) return users;
  return users.filter(
    (user) =>
      normalizeSearch(user.name).includes(text) ||
      normalizeSearch(user.shortName ?? "").includes(text) ||
      String(user.id).toLowerCase().includes(text),
  );
}
