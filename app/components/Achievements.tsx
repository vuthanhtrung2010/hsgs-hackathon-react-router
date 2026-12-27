import { type CSSProperties } from "react";
import { Check } from "lucide-react";
import { getAchievements } from "~/lib/achievements";
import { format, parseISO } from "date-fns";
import {
  QuizzesIcon,
  ActiveDaysIcon,
  HighestStreakIcon,
  PeakDayIcon,
} from "./ActivityStatIcons";
import StreakFlame from "./StreakFlame";
import styles from "./Achievements.module.css";

export const artwork = {
  "First steps": [QuizzesIcon, "#54bc06"],
  "On target": [PeakDayIcon, "#ff5855"],
  Regular: [ActiveDaysIcon, "#10a9e9"],
  Centurion: [HighestStreakIcon, "#ffae00"],
  "On fire": [StreakFlame, "#ff8400"],
  Marathon: [ActiveDaysIcon, "#9577ef"],
} as const;

export default function Achievements({
  summary,
  onDay,
}: {
  summary: ReturnType<typeof getAchievements>;
  onDay: (date: string) => void;
}) {
  const { collection, earnedCount, next, practicedToday } = summary;
  const NextIcon = next ? artwork[next.name][0] : HighestStreakIcon;
  const remaining = next ? next.goal - next.progress : 0;
  const days = next && ["Regular", "Marathon", "On fire"].includes(next.name);
  const unit = days
    ? remaining === 1
      ? "day"
      : "days"
    : remaining === 1
      ? "quiz"
      : "quizzes";
  const when = practicedToday ? "tomorrow" : "today";
  const hint =
    next?.name === "On fire"
      ? `Complete a quiz ${when} to ${remaining === 1 ? "reach a 7-day streak" : "keep the streak going"}.`
      : days
        ? `Complete a quiz ${when} to add another active day.`
        : next?.name === "On target"
          ? "Finish three quizzes in the same day."
          : "Every completed quiz counts toward this badge.";

  return (
    <section
      aria-label="Achievements"
      className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Achievements</h2>
        <span className="text-sm font-bold text-primary">
          {earnedCount} of {collection.length} earned
        </span>
      </div>
      <ul className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {collection.map(
          ({ name, description, goal, earned, earnedOn, progress }) => {
            const [Icon, color] = artwork[name];
            return (
              <li
                key={name}
                style={{ "--accent-color": color } as CSSProperties}
                className={styles.medal}
                data-earned={earned}
              >
                <div className={styles.coin}>
                  <Icon className="size-12 drop-shadow-sm" />
                  {earned && (
                    <Check
                      aria-hidden
                      className="absolute -right-1.5 -bottom-1 size-6 rounded-full border-[3px] border-card bg-[#55bd06] p-0.5 text-white"
                      strokeWidth={4}
                    />
                  )}
                </div>
                <b className="text-[15px]">{name}</b>
                <span className="mt-0.5 text-xs text-muted-foreground">
                  {description}
                </span>
                {earnedOn ? (
                  <button
                    aria-haspopup="dialog"
                    onClick={() => onDay(earnedOn)}
                    className="mt-auto pt-2 text-xs font-bold text-primary hover:underline"
                  >
                    <span className="sr-only">{name} earned on </span>
                    <time dateTime={earnedOn}>
                      {format(parseISO(earnedOn), "MMM d, yyyy")}
                    </time>
                  </button>
                ) : (
                  <>
                    <div
                      aria-hidden
                      className="mt-3 h-2 w-3/4 overflow-hidden rounded-full bg-muted"
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(progress / goal) * 100}%` }}
                      />
                    </div>
                    <strong className="mt-1 text-xs text-primary">
                      {progress} / {goal}
                    </strong>
                  </>
                )}
              </li>
            );
          },
        )}
      </ul>
      <div className="flex items-center gap-3 rounded-2xl bg-primary/10 p-4 text-sm">
        <NextIcon className="size-10 shrink-0" />
        {next ? (
          <div>
            <b>
              {remaining} more {unit} to earn “{next.name}”
            </b>
            <p className="text-muted-foreground">{hint}</p>
          </div>
        ) : (
          <b>All six badges earned in this course!</b>
        )}
      </div>
    </section>
  );
}
