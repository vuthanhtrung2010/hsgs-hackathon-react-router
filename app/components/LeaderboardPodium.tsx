import { Link, useLocation } from "react-router";
import Mascot from "./Mascot";
import type { LeaderboardUser, SortField } from "~/lib/leaderboard-utils";

const medals = [
  "bg-[#ffcf32] text-[#824400] border-[#ffe985] shadow-[0_3px_0_#ef9400]",
  "bg-[#c8d7f1] text-[#41527c] border-[#ecf4ff] shadow-[0_3px_0_#849bc8]",
  "bg-[#ffad72] text-[#873800] border-[#ffd1a5] shadow-[0_3px_0_#d36d40]",
];

export function RankMedal({ place }: { place: number }) {
  return (
    <span
      aria-label={`Rank ${place}`}
      className={`inline-grid size-7 shrink-0 place-items-center rounded-full text-sm font-extrabold tabular-nums ${place <= 3 ? "border-[3px] " + medals[place - 1] : "text-muted-foreground font-medium"}`}
    >
      {place}
    </span>
  );
}

function podiumValue({ course }: LeaderboardUser, field: SortField) {
  switch (field) {
    case "quizzes":
      return `${course.quizzesCompleted} ${course.quizzesCompleted === 1 ? "quiz" : "quizzes"}`;
    case "streak":
      return course.courseCompleted
        ? "Done"
        : `${course.streak ?? 0} ${course.streak === 1 ? "day" : "days"}`;
    case "debt":
      return `Debt: ${course.debt ?? 0}`;
    case "name":
    case "rating":
      return course.rating && course.rating !== 1500
        ? Math.round(course.rating)
        : "Unrated";
  }
}

export default function LeaderboardPodium({
  leaders,
  field,
}: {
  leaders: LeaderboardUser[];
  field: SortField;
}) {
  const { pathname } = useLocation();
  const buildUserLink = (user: LeaderboardUser) => {
    const params = new URLSearchParams();
    if (user.course?.courseId !== undefined && user.course?.courseId !== null) {
      params.set("courseId", String(user.course.courseId));
    }
    if (pathname.startsWith("/ranking/")) {
      params.set("from", pathname);
    }
    const qs = params.toString();
    return qs ? `/user/${user.id}?${qs}` : `/user/${user.id}`;
  };
  return (
    <ol
      aria-label="First three students in the current sort order"
      className="relative flex w-full max-w-xl items-end justify-center gap-1.5 px-2 pt-9 sm:gap-3 sm:px-5"
    >
      {leaders.map((user, index) => {
        const place = index + 1;
        const value = podiumValue(user, field);
        return (
          <li
            key={user.id}
            className={`w-1/3 min-w-0 ${place === 1 ? "order-2" : place === 2 ? "order-1" : "order-3"}`}
          >
            <Link
              to={buildUserLink(user)}
              title={user.name}
              className="group block rounded-t-2xl focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Mascot place={place} />
              <div
                className={`relative rounded-t-2xl border-t-4 border-white/30 bg-linear-to-b px-1 pt-3 text-center text-white ${place === 1 ? "h-32 from-[#8957fc] to-[#5834bf]" : place === 2 ? "h-28 from-[#8573e8] to-[#5844b5]" : "h-[6.5rem] from-[#9676e9] to-[#6745bf]"}`}
              >
                <span className="absolute -top-4 left-1.5 z-20 sm:left-3">
                  <RankMedal place={place} />
                </span>
                <span className="flex min-h-9 items-center justify-center px-1 text-xs font-semibold leading-[18px] sm:text-sm">
                  <span className="line-clamp-2 wrap-anywhere group-hover:underline">
                    {user.name}
                  </span>
                </span>
                <strong
                  className={`mt-1 block font-extrabold tabular-nums ${typeof value === "number" ? "text-xl sm:text-2xl" : "text-xs sm:text-base"}`}
                >
                  {value}
                </strong>
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
