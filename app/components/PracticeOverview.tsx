import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  buildDailyActivity,
  type ActivitySubmission,
} from "~/lib/daily-activity";
import { Button } from "~/components/ui/button";
import { ProfileThemes, type useProfileTheme } from "./ProfileThemes";
import ProfileLandscape from "./ProfileLandscape";
import StreakFlame from "~/components/StreakFlame";

interface PracticeOverviewProps {
  submissions: ActivitySubmission[];
  userId: string;
  quizUrl?: string;
  profile: ReturnType<typeof useProfileTheme>;
}

export default function PracticeOverview({
  submissions,
  userId,
  quizUrl,
  profile,
}: PracticeOverviewProps) {
  const [paused, setPaused] = useState(false);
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
      <div className="relative isolate overflow-hidden rounded-2xl p-4 text-white min-[370px]:p-5 sm:p-7">
        <div
          className="absolute inset-0 -z-30"
          style={{ backgroundColor: profile.theme.sky }}
        />
        <div className="absolute bottom-0 right-0 -z-20 h-full w-full max-sm:max-h-[43vw] max-sm:[mask-image:linear-gradient(transparent,black_25%)]">
          <ProfileLandscape
            theme={profile.theme}
            motion={paused ? "paused" : "playing"}
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/35 via-black/55 via-50% to-transparent to-75% sm:hidden" />
        <div className="mb-4 flex items-center gap-2">
          <ProfileThemes profile={profile} />
          <button
            type="button"
            aria-label={
              paused ? "Play landscape animation" : "Pause landscape animation"
            }
            onClick={() => setPaused(!paused)}
            className="grid size-8 place-items-center rounded-full border border-white/30 bg-black/20 hover:bg-black/40 motion-reduce:hidden"
          >
            {paused ? (
              <Play className="size-3.5" fill="currentColor" />
            ) : (
              <Pause className="size-3.5" fill="currentColor" />
            )}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <StreakFlame className="size-10 -ml-2 sm:size-12" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">
            {currentStreak ? `${currentStreak}-day streak` : "Start a streak"}
          </h2>
        </div>
        <p className="mt-2 max-w-[61%] sm:max-w-[46%] text-sm font-medium text-white drop-shadow-sm">
          {message}
        </p>
        <Button
          asChild
          className="mt-5 rounded-xl h-11 px-4 max-[365px]:text-xs font-bold bg-white text-[var(--profile-accent)] shadow-[0_4px_0_#0003] hover:bg-white/90 active:translate-y-1 active:shadow-none"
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
