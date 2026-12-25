import { useEffect, useMemo, useState } from "react";
import { BarChart3, LineChart } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useTheme } from "~/components/ThemeProvider";
import StreakFlame from "~/components/StreakFlame";
import {
  ActiveDaysIcon,
  HighestStreakIcon,
  PeakDayIcon,
  QuizzesIcon,
} from "~/components/ActivityStatIcons";
import {
  buildDailyActivity,
  type ActivityRange,
  type ActivitySubmission,
} from "~/lib/daily-activity";

type ChartView = "bar" | "line";

interface DailyActivityChartProps {
  submissions: ActivitySubmission[];
  courseName?: string;
}

const RANGE_OPTIONS: { value: ActivityRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "All" },
];

export default function DailyActivityChart({
  submissions,
  courseName,
}: DailyActivityChartProps) {
  const [chartView, setChartView] = useState<ChartView>("bar");
  const [range, setRange] = useState<ActivityRange>("30d");
  const [chartsModule, setChartsModule] = useState<{
    Bar: any;
    Line: any;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { actualTheme } = useTheme();

  const activity = useMemo(
    () => buildDailyActivity(submissions, range),
    [submissions, range],
  );

  useEffect(() => {
    let isMounted = true;

    const loadChart = async () => {
      if (typeof window === "undefined") return;

      try {
        const [chartModule, reactChartModule] = await Promise.all([
          import("chart.js"),
          import("react-chartjs-2"),
        ]);

        const {
          Chart: ChartJS,
          CategoryScale,
          LinearScale,
          BarElement,
          PointElement,
          LineElement,
          Tooltip,
          Legend,
          Filler,
          defaults,
        } = chartModule;

        ChartJS.register(
          CategoryScale,
          LinearScale,
          BarElement,
          PointElement,
          LineElement,
          Tooltip,
          Legend,
          Filler,
        );

        defaults.color = actualTheme === "dark" ? "#e5e5e5" : "#666";

        if (isMounted) {
          setChartsModule({
            Bar: reactChartModule.Bar,
            Line: reactChartModule.Line,
          });
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Failed to load daily activity chart:", error);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadChart();

    return () => {
      isMounted = false;
    };
  }, [actualTheme]);

  const isDark = actualTheme === "dark";
  const accentColor = isDark ? "#34d399" : "#10b981";
  const accentFill =
    chartView === "bar"
      ? isDark
        ? "rgba(52, 211, 153, 0.75)"
        : "rgba(16, 185, 129, 0.8)"
      : isDark
        ? "rgba(52, 211, 153, 0.15)"
        : "rgba(16, 185, 129, 0.15)";

  const labels = useMemo(
    () => activity.points.map((p) => format(parseISO(p.date), "MMM d")),
    [activity.points],
  );

  const data = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Quizzes completed",
          data: activity.points.map((p) => p.count),
          borderColor: accentColor,
          backgroundColor: accentFill,
          borderRadius: chartView === "bar" ? 4 : undefined,
          borderWidth: chartView === "line" ? 2 : 0,
          fill: chartView === "line",
          tension: 0.3,
          pointRadius: activity.points.map((p) =>
            chartView === "line" && activity.peakDay?.date === p.date
              ? 6
              : activity.points.length > 45
                ? 0
                : 3,
          ),
          pointHoverRadius: activity.points.map((p) =>
            chartView === "line" && activity.peakDay?.date === p.date ? 8 : 5,
          ),
          pointBackgroundColor: activity.points.map((p) =>
            chartView === "line" && activity.peakDay?.date === p.date
              ? "#ef4444"
              : accentColor,
          ),
          pointBorderColor: activity.points.map((p) =>
            chartView === "line" && activity.peakDay?.date === p.date
              ? isDark
                ? "#1f2937"
                : "#ffffff"
              : accentColor,
          ),
          pointBorderWidth: activity.points.map((p) =>
            chartView === "line" && activity.peakDay?.date === p.date ? 2 : 1,
          ),
          maxBarThickness: 28,
        },
      ],
    }),
    [
      labels,
      activity.points,
      activity.peakDay,
      accentColor,
      accentFill,
      chartView,
      isDark,
    ],
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: "index" as const,
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: isDark ? "#e5e5e5" : "#666",
            maxTicksLimit: 10,
            maxRotation: 0,
            autoSkip: true,
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: 3,
          grid: {
            color: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
          },
          ticks: {
            color: isDark ? "#e5e5e5" : "#666",
            stepSize: 1,
            precision: 0,
          },
        },
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: isDark ? "#1f2937" : "#ffffff",
          titleColor: isDark ? "#f9fafb" : "#111827",
          bodyColor: isDark ? "#e5e7eb" : "#374151",
          borderColor: isDark ? "#374151" : "#d1d5db",
          borderWidth: 1,
          callbacks: {
            title: (items: any[]) => {
              const index = items[0]?.dataIndex;
              if (index === undefined) return "";
              const point = activity.points[index];
              if (!point) return "";
              return format(parseISO(point.date), "EEEE, MMM d, yyyy");
            },
            label: (item: any) => {
              const count = item.parsed.y ?? 0;
              const point = activity.points[item.dataIndex];
              const isPeak =
                point && activity.peakDay?.date === point.date && count > 0;
              return `${count} ${count === 1 ? "quiz" : "quizzes"} completed${isPeak ? " (Peak day)" : ""}`;
            },
          },
        },
      },
    }),
    [isDark, activity.points, activity.peakDay],
  );

  const ChartComponent =
    chartsModule && (chartView === "bar" ? chartsModule.Bar : chartsModule.Line);

  return (
    <div className="bg-card border rounded-lg p-6 min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-xl font-semibold">
            Daily Activity{courseName ? ` - ${courseName}` : ""}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quizzes completed per day to track consistency
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Range selector */}
          <div
            role="group"
            aria-label="Activity time range"
            className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5"
          >
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={range === opt.value}
                onClick={() => setRange(opt.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  range === opt.value
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Chart type toggle */}
          <div
            role="group"
            aria-label="Chart view type"
            className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5"
          >
            <button
              type="button"
              aria-pressed={chartView === "bar"}
              onClick={() => setChartView("bar")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                chartView === "bar"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <BarChart3 className="size-3.5" aria-hidden="true" />
              Bar
            </button>
            <button
              type="button"
              aria-pressed={chartView === "line"}
              onClick={() => setChartView("line")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                chartView === "line"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LineChart className="size-3.5" aria-hidden="true" />
              Line
            </button>
          </div>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
        <div className="rounded-lg bg-muted/40 px-3 py-2.5 flex items-center gap-2.5">
          <QuizzesIcon className="size-7 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">Quizzes</div>
            <div className="text-lg font-semibold leading-tight tabular-nums">
              {activity.totalQuizzes}
            </div>
          </div>
        </div>
        <div className="rounded-lg bg-muted/40 px-3 py-2.5 flex items-center gap-2.5">
          <ActiveDaysIcon className="size-7 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">Active days</div>
            <div className="text-lg font-semibold leading-tight tabular-nums">
              {activity.activeDays}
            </div>
          </div>
        </div>
        <div className="rounded-lg bg-muted/40 px-3 py-2.5 flex items-center gap-2.5">
          <StreakFlame
            active={activity.currentStreak > 0}
            className="size-7 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">Current streak</div>
            <div className="text-lg font-semibold leading-tight tabular-nums">
              {activity.currentStreak}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {activity.currentStreak === 1 ? "day" : "days"}
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-lg bg-muted/40 px-3 py-2.5 flex items-center gap-2.5">
          <HighestStreakIcon className="size-7 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">Highest streak</div>
            <div className="text-lg font-semibold leading-tight tabular-nums">
              {activity.longestStreak}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {activity.longestStreak === 1 ? "day" : "days"}
              </span>
            </div>
          </div>
        </div>
        <div
          className="col-span-2 sm:col-span-1 rounded-lg bg-muted/40 px-3 py-2.5 flex items-center gap-2.5"
          title={
            activity.peakDay
              ? `${activity.peakDay.count} ${activity.peakDay.count === 1 ? "quiz" : "quizzes"} on ${format(parseISO(activity.peakDay.date), "EEEE, MMM d, yyyy")}`
              : "No quizzes in this period"
          }
        >
          <PeakDayIcon className="size-7 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">Most in a day</div>
            {activity.peakDay ? (
              <div className="flex flex-wrap items-baseline gap-x-1.5 leading-tight">
                <span className="text-lg font-semibold tabular-nums">
                  {activity.peakDay.count}
                </span>
                <span className="text-[11px] text-muted-foreground truncate">
                  {format(parseISO(activity.peakDay.date), "MMM d, yyyy")}
                </span>
              </div>
            ) : (
              <div className="text-lg font-semibold leading-tight text-muted-foreground">
                —
              </div>
            )}
          </div>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="relative w-full h-[260px] bg-muted/20 rounded-md border border-border flex items-center justify-center">
          <p className="text-sm text-muted-foreground">
            No quiz activity recorded for this course yet
          </p>
        </div>
      ) : isLoading ? (
        <div className="w-full h-[260px] bg-muted/20 rounded-md border border-border flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading chart...</p>
        </div>
      ) : !ChartComponent ? (
        <div className="w-full h-[260px] bg-muted/20 rounded-md border border-border flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Failed to load chart</p>
        </div>
      ) : (
        <div className="relative w-full min-w-0 h-[260px]">
          <ChartComponent data={data} options={options} />
        </div>
      )}
    </div>
  );
}
