import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  buildDailyActivity,
  type ActivitySubmission,
} from "~/lib/daily-activity";
import { Button } from "~/components/ui/button";
import StreakFlame from "~/components/StreakFlame";

interface PracticeOverviewProps {
  submissions: ActivitySubmission[];
  userId: string;
  quizUrl?: string;
}

export default function PracticeOverview({
  submissions,
  userId,
  quizUrl,
}: PracticeOverviewProps) {
  const { currentStreak, points, activeDays } = useMemo(
    () => buildDailyActivity(submissions, "7d"),
    [submissions],
  );
  const practicedToday = points.at(-1)?.count ?? 0;
  const message = practicedToday
    ? "Nice work! Practice tomorrow to keep it going."
    : currentStreak
      ? "Complete one quiz today to keep it going."
      : "Complete one quiz today to light the flame.";

  return (
    <section
      aria-label="Practice progress"
      className="grid gap-4 lg:grid-cols-[1.85fr_1fr]"
    >
      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-linear-to-r from-[#f1edff] to-[#dcd4ff] p-5 sm:p-7 dark:from-[#2b2249] dark:to-[#4f3b8e]">
        <img
          src="/profile-summit.svg"
          alt=""
          className="absolute bottom-0 right-0 -z-10 w-[45%] sm:w-[52%] max-h-full object-contain object-bottom-right"
        />
        <div className="flex items-center gap-2">
          <StreakFlame className="size-10 -ml-2 sm:size-12" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#372468] dark:text-white">
            {currentStreak ? `${currentStreak}-day streak` : "Start a streak"}
          </h2>
        </div>
        <p className="mt-2 max-w-[72%] sm:max-w-[54%] text-sm font-medium text-[#564584] dark:text-violet-100">
          {message}
        </p>
        <Button
          asChild
          className="mt-5 rounded-xl h-11 px-4 font-bold bg-[#6741d8] text-white shadow-[0_4px_0_#4828aa] hover:bg-[#5832c5] active:translate-y-1 active:shadow-none"
        >
          {quizUrl ? (
            <a href={quizUrl} target="_blank" rel="noopener noreferrer">
              {practicedToday ? "Practice more" : "Practice now"}{" "}
              <ArrowRight aria-hidden />
            </a>
          ) : (
            <Link to={`/user/${userId}/unsolved`}>
              Find exercises <ArrowRight aria-hidden />
            </Link>
          )}
        </Button>
      </div>
      <div className="flex flex-col justify-center gap-5 rounded-2xl border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Last 7 days</h2>
          <span className="text-sm font-semibold text-primary">
            {activeDays} / 7 active
          </span>
        </div>
        <ol className="flex justify-between">
          {points.map(({ date, count }, index) => {
            const day = parseISO(date);
            const today = index === points.length - 1;
            const quizzes = `${count} ${count === 1 ? "quiz" : "quizzes"}`;
            return (
              <li
                key={date}
                title={`${format(day, "MMM d")} · ${quizzes}`}
                className="flex flex-col items-center gap-2"
              >
                <span
                  className={`text-xs font-semibold ${today ? "text-primary" : "text-muted-foreground"}`}
                >
                  {format(day, "EEE")}
                </span>
                <span
                  className={`grid size-7 sm:size-9 place-items-center rounded-full text-xs font-bold ${today ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""} ${count ? "bg-[#58cc02] text-white shadow-[inset_0_-3px_0_#46a302]" : "bg-muted text-muted-foreground"}`}
                >
                  {count ? (
                    <Check aria-hidden className="size-5" strokeWidth={4} />
                  ) : (
                    format(day, "d")
                  )}
                  <span className="sr-only">
                    {today && "Today, "}
                    {quizzes}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-muted-foreground">
          {activeDays === 7
            ? "A full week of practice!"
            : practicedToday
              ? `${practicedToday} ${practicedToday === 1 ? "quiz" : "quizzes"} completed today.`
              : "One quiz earns today’s checkmark."}
        </p>
      </div>
    </section>
  );
}
