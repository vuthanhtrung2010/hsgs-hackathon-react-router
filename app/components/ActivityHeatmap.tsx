import StreakMonth from "./StreakMonth";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  autoUpdate,
  flip,
  offset,
  shift,
  hide,
  useFloating,
} from "@floating-ui/react-dom";
import { format, parseISO } from "date-fns";
import { ActiveDaysIcon } from "./ActivityStatIcons";
import {
  buildDailyActivity,
  type ActivitySubmission,
} from "~/lib/daily-activity";

const shades = [
  "bg-muted",
  "bg-primary/25",
  "bg-primary/50",
  "bg-primary/75",
  "bg-primary",
];
const steps: Record<string, number> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
};

function DayTooltip({
  anchor,
  label,
}: {
  anchor: HTMLButtonElement;
  label: string;
}) {
  const { refs, floatingStyles, isPositioned, middlewareData } = useFloating({
    elements: { reference: anchor },
    placement: "top",
    strategy: "fixed",
    middleware: [
      offset(8),
      flip(),
      shift({ padding: { left: 26, right: 26 } }),
      hide(),
    ],
    whileElementsMounted: autoUpdate,
  });
  return (
    <div
      role="tooltip"
      ref={refs.setFloating}
      style={{
        ...floatingStyles,
        visibility:
          isPositioned && !middlewareData.hide?.referenceHidden
            ? "visible"
            : "hidden",
      }}
      className="pointer-events-none z-50 w-max rounded-lg bg-foreground px-3 py-2 text-xs font-medium text-background shadow-md"
    >
      {label}
    </div>
  );
}

type CalendarProps = {
  onDay: (date: string) => void;
  submissions: ActivitySubmission[];
};
export default function ActivityHeatmap({ submissions, onDay }: CalendarProps) {
  const [view, setView] = useState<"Month" | "Year">("Month");
  return (
    <section
      aria-label="Practice calendar"
      className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ActiveDaysIcon className="size-7" /> Practice calendar
        </h2>
        <div
          className="flex rounded-xl bg-muted p-1"
          role="group"
          aria-label="Calendar view"
        >
          {(["Month", "Year"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className="rounded-lg px-4 py-1.5 text-sm font-bold text-muted-foreground aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm"
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      {view === "Month" ? (
        <StreakMonth submissions={submissions} onDay={onDay} />
      ) : (
        <YearHeatmap submissions={submissions} onDay={onDay} />
      )}
    </section>
  );
}

function YearHeatmap({ submissions, onDay }: CalendarProps) {
  const scroll = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(364);
  const [anchor, setAnchor] = useState<HTMLButtonElement>();
  useEffect(() => {
    if (!anchor) return;
    function dismiss(event: KeyboardEvent | PointerEvent) {
      if ("key" in event ? event.key === "Escape" : event.target !== anchor)
        setAnchor(undefined);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [anchor]);
  const activity = useMemo(() => {
    const summary = buildDailyActivity(submissions, "365d");
    const days = summary.points.map(({ date, count }) => {
      const day = parseISO(date);
      return {
        date,
        count,
        month: day.getDate() === 1 ? format(day, "MMM") : null,
        label:
          format(day, "EEE, MMM d, yyyy") +
          " · " +
          count +
          (count === 1 ? " quiz" : " quizzes"),
      };
    });
    const offset = (parseISO(days[0].date).getDay() + 6) % 7;
    return { ...summary, days, offset };
  }, [submissions]);
  const { days, offset } = activity;
  const columns = Math.ceil((days.length + offset) / 7);
  useEffect(() => {
    setAnchor(undefined);
    if (scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth;
  }, [activity]);

  return (
    <>
      <p className="mt-3 text-sm text-muted-foreground">
        <strong className="text-foreground">{activity.activeDays}</strong>{" "}
        active {activity.activeDays === 1 ? "day" : "days"} in the last 365 days
      </p>
      <div className="mt-4 flex gap-2 text-xs text-muted-foreground">
        <div aria-hidden className="mt-6 mb-1 grid grid-rows-7 items-center">
          <span className="row-start-1">Mon</span>
          <span className="row-start-3">Wed</span>
          <span className="row-start-5">Fri</span>
          <span className="row-start-7">Sun</span>
        </div>
        <div ref={scroll} className="flex-1 overflow-x-auto px-1 pb-1">
          <div
            className="grid min-w-[795px] gap-[3px]"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))`,
              gridTemplateRows: "21px repeat(7, 1fr)",
            }}
          >
            {days.map(({ month, date }, i) => {
              const column = Math.floor((i + offset) / 7) + 1;
              return (
                month &&
                column < columns && (
                  <span
                    aria-hidden
                    key={date}
                    style={{ gridColumn: column, gridRow: 1 }}
                  >
                    {month}
                  </span>
                )
              );
            })}
            {days.map(({ date, label, count }, i) => (
              <button
                key={date}
                type="button"
                aria-label={label}
                aria-haspopup="dialog"
                tabIndex={selected === i ? 0 : -1}
                style={{
                  gridColumn: Math.floor((i + offset) / 7) + 1,
                  gridRow: 2 + ((i + offset) % 7),
                }}
                className={`cursor-pointer aspect-square rounded-[3px] hover:ring-2 focus:ring-2 ring-primary ring-offset-1 ring-offset-card ${shades[Math.min(count, 4)]}`}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch")
                    setAnchor(event.currentTarget);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== "touch") setAnchor(undefined);
                }}
                onClick={() => {
                  setSelected(i);
                  setAnchor(undefined);
                  onDay(date);
                }}
                onFocus={(event) => {
                  setSelected(i);
                  setAnchor(event.currentTarget);
                }}
                onBlur={() => setAnchor(undefined)}
                onKeyDown={(event) => {
                  const delta = steps[event.key];
                  if (!delta) return;
                  event.preventDefault();
                  event.currentTarget.parentElement
                    ?.querySelectorAll("button")
                    [i + delta]?.focus();
                }}
              />
            ))}
          </div>
        </div>
      </div>
      {anchor && (
        <DayTooltip
          anchor={anchor}
          label={anchor.getAttribute("aria-label")!}
        />
      )}
      <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 text-xs text-muted-foreground">
        <span className="mr-auto">
          Select a day to see quizzes and milestones
        </span>
        0{" "}
        {shades.map((shade, i) => (
          <span
            key={shade}
            title={i === 4 ? "4+ quizzes" : String(i)}
            className={`size-3 rounded-[3px] ${shade}`}
          />
        ))}{" "}
        4+ quizzes
      </div>
    </>
  );
}
