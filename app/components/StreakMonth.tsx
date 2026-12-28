import { groupByMonth } from "~/lib/monthly-recap";
import { useMemo, useState } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  buildDailyActivity,
  type ActivitySubmission,
} from "~/lib/daily-activity";
import { season, SeasonalHills } from "./Seasons";
import StreakFlame from "./StreakFlame";

export default function StreakMonth({
  submissions,
  onDay,
}: {
  submissions: ActivitySubmission[];
  onDay: (date: string) => void;
}) {
  const [back, setBack] = useState(0);
  const months = useMemo(() => groupByMonth(submissions), [submissions]);
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const start = startOfMonth(subMonths(now, back));
  const month = start.getMonth();
  const days = eachDayOfInterval({ start, end: endOfMonth(start) }).map((d) =>
    format(d, "yyyy-MM-dd"),
  );
  const offset = (start.getDay() + 6) % 7;
  const {
    longestStreak: best,
    activeDays: active,
    totalQuizzes: quizzes,
    points,
  } = buildDailyActivity(
    months.get(format(start, "yyyy-MM")) ?? [],
    "all",
    endOfMonth(start),
  );
  const counts = new Map(points.map((p) => [p.date, p.count]));
  const first = [...months.keys()].sort()[0] ?? format(now, "yyyy-MM");
  const arrow =
    "grid size-9 place-items-center rounded-xl border bg-card text-foreground enabled:hover:bg-secondary disabled:opacity-30";
  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] lg:gap-8">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <button
            aria-label="Previous month"
            className={arrow}
            disabled={format(start, "yyyy-MM") <= first}
            onClick={() => setBack(back + 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <h3 className="font-bold" aria-live="polite">
            {format(start, "MMMM yyyy")}
          </h3>
          <button
            aria-label="Next month"
            className={arrow}
            disabled={isSameMonth(start, now)}
            onClick={() => setBack(back - 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-y-2 text-center">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span
              key={d}
              className="pb-1 text-[11px] font-semibold text-muted-foreground sm:text-xs"
            >
              {d}
            </span>
          ))}
          {days.map((date, i) => {
            const n = counts.get(date) ?? 0;
            const column = (offset + i) % 7;
            const previous = column !== 0 && counts.get(days[i - 1]);
            const next = column !== 6 && counts.get(days[i + 1]);
            const label =
              format(parseISO(date), "EEE, MMM d, yyyy") +
              " · " +
              n +
              (n === 1 ? " quiz" : " quizzes");
            return (
              <div
                key={date}
                style={{ gridColumn: column + 1 }}
                className={`relative grid place-items-center ${n ? "bg-orange-400/20" : ""} ${previous ? "" : "rounded-l-full"} ${next ? "" : "rounded-r-full"}`}
              >
                <button
                  aria-label={label}
                  aria-current={date === today ? "date" : undefined}
                  aria-haspopup="dialog"
                  title={label}
                  disabled={date > today}
                  onClick={() => onDay(date)}
                  className={`relative grid aspect-square w-full max-w-9 place-items-center rounded-full text-sm font-bold tabular-nums enabled:hover:ring-2 enabled:hover:ring-primary focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-35 sm:max-w-11 sm:text-base ${n ? "bg-[#ff9e16] text-[#4f2600] shadow-[inset_0_-3px_0_#ea7309,inset_0_2px_0_#ffbd4a]" : "text-muted-foreground"} ${date === today ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""}`}
                >
                  {i + 1}
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Select a day to see quizzes and milestones.
        </p>
      </div>
      <div
        className="relative flex flex-col justify-between overflow-hidden rounded-2xl text-[#21213c]"
        style={{
          background: `linear-gradient(#ffffffbe,transparent),${season(month).sky}`,
        }}
      >
        <div className="relative z-10 px-4 pt-4 sm:px-6 sm:pt-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <StreakFlame active={best > 0} className="size-6" />
            Best streak in {format(start, "MMMM")}
          </div>
          <p className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
            {best} {best === 1 ? "day" : "days"}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span>
              <strong>{active}</strong> active {active === 1 ? "day" : "days"}
            </span>
            <span>
              <strong>{quizzes}</strong> {quizzes === 1 ? "quiz" : "quizzes"}
            </span>
          </div>
          {back > 0 && (
            <button
              className="mt-3 rounded-xl bg-white/70 px-3 py-1.5 text-xs font-bold hover:bg-white"
              onClick={() => setBack(0)}
            >
              Back to today
            </button>
          )}
        </div>
        <div className="relative mt-2 sm:max-lg:-mt-20 sm:max-lg:ml-auto sm:max-lg:w-1/2">
          <SeasonalHills month={month} />
        </div>
      </div>
    </div>
  );
}
