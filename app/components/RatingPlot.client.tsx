import { useRef } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import {
  Chart,
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  Tooltip,
  type ChartOptions,
  type Plugin,
} from "chart.js";
import { Line } from "react-chartjs-2";
import zoom from "chartjs-plugin-zoom";
import "chartjs-adapter-date-fns";
import { useTheme } from "~/components/ThemeProvider";
import {
  DEFAULT_RATING_THRESHOLDS as thresholds,
  getRatingTitle,
} from "~/lib/rating";
import { Button } from "~/components/ui/button";

Chart.register(
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  Tooltip,
  zoom,
);

type Point = { x: number; y: number; change?: number };
const tiers = [
  { start: thresholds.newbieThreshold, color: "#94a3b8" },
  { start: thresholds.amateurThreshold, color: "#49d784" },
  { start: thresholds.expertThreshold, color: "#579aff" },
  { start: thresholds.candidateMasterThreshold, color: "#ad78ff" },
  { start: thresholds.masterThreshold, color: "#ffb42e" },
  { start: thresholds.grandmasterThreshold, color: "#ff586c" },
  { start: thresholds.targetThreshold, color: "#f555c0" },
  { start: thresholds.adminThreshold, color: "#26d4d0" },
];

const bands: Plugin<"line"> = {
  id: "ratingBands",
  beforeDraw({ ctx, chartArea, scales: { y } }) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    tiers.forEach(({ start, color }, i) => {
      const bottom = y.getPixelForValue(Math.max(start, y.min));
      const top = y.getPixelForValue(
        Math.min(tiers[i + 1]?.start ?? y.max, y.max),
      );
      if (bottom <= top) return;
      ctx.fillStyle = color;
      ctx.fillRect(chartArea.left, top, chartArea.width, bottom - top);
    });
    ctx.restore();
  },
};

export default function RatingPlot({ points }: { points: Point[] }) {
  const ref = useRef<Chart<"line", Point[]>>(null);
  const dark = useTheme().actualTheme === "dark";
  const text = dark ? "#ced0e3" : "#5b6278";
  const grid = dark ? "#ffffff20" : "#25304a1c";
  const gold = dark ? "#ffda58" : "#dc9000";
  const last = points.length - 1;
  const span = points[last].x - points[0].x;
  const padding = span ? span * 0.025 : 86_400_000;
  const minX = points[0].x - padding;
  const maxX = points[last].x + padding;
  const low = points.reduce((min, p) => Math.min(min, p.y), Infinity);
  const high = points.reduce((max, p) => Math.max(max, p.y), -Infinity);
  // Leave room for the next tier so learners can see the next milestone.
  const next = tiers.find((t) => t.start > high);
  const min = Math.max(0, Math.floor((low - 100) / 100) * 100);
  const max = Math.ceil(((next?.start ?? high) + 100) / 100) * 100;
  const visible = tiers.filter(
    (t, i) => t.start < max && (tiers[i + 1]?.start ?? Infinity) > min,
  );
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: "nearest", axis: "x", intersect: false },
    scales: {
      x: {
        type: "time",
        min: minX,
        max: maxX,
        time: {
          tooltipFormat: "MMM d, yyyy · HH:mm",
          displayFormats: { month: "MMM yy", day: "MMM d" },
        },
        ticks: {
          color: text,
          maxRotation: 0,
          autoSkipPadding: 12,
          maxTicksLimit: 12,
        },
        grid: { color: grid },
      },
      y: {
        min,
        max,
        afterBuildTicks(scale) {
          const ticks = visible.map((t) => t.start).filter((v) => v > min);
          if (!ticks.length) return;
          const gap = (max - min) * 0.08;
          if (ticks[0] - min > gap) ticks.unshift(min);
          if (max - ticks[ticks.length - 1] > gap) ticks.push(max);
          scale.ticks = ticks.map((value) => ({ value }));
        },
        ticks: {
          autoSkip: false,
          color: text,
          callback: (value) => String(value),
          padding: 8,
        },
        grid: { color: grid },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        displayColors: false,
        padding: 12,
        backgroundColor: "#191b30",
        bodySpacing: 5,
        callbacks: {
          label({ dataIndex: i }) {
            const value = points[i].y;
            const delta =
              points[i].change ?? (i ? value - points[i - 1].y : null);
            const change =
              delta === null ? "" : ` (${delta > 0 ? "+" : ""}${delta})`;
            return [`Rating  ${value}${change}`, getRatingTitle(value)];
          },
        },
      },
      zoom: {
        limits: { x: { min: minX, max: maxX, minRange: span / 100 } },
        pan: { enabled: span > 0, mode: "x" },
        zoom: {
          mode: "x",
          wheel: { enabled: span > 0, modifierKey: "ctrl" },
          pinch: { enabled: span > 0 },
        },
      },
    },
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
          {visible.map(({ start, color }) => (
            <span key={start} className="inline-flex items-center gap-1.5">
              <span
                className="size-3 rounded-[3px]"
                style={{ backgroundColor: color }}
              />
              {getRatingTitle(start || 1)}{" "}
              <span className="text-muted-foreground">{start}+</span>
            </span>
          ))}
        </div>
        {span > 0 && (
          <div
            role="group"
            aria-label="Rating chart zoom"
            className="flex rounded-lg border p-0.5"
          >
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              title="Zoom out"
              aria-label="Zoom out"
              onClick={() => ref.current?.zoom(0.7)}
            >
              <Minus />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              title="Zoom in"
              aria-label="Zoom in"
              onClick={() => ref.current?.zoom(1.3)}
            >
              <Plus />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => ref.current?.resetZoom()}
            >
              <RotateCcw />
              Reset
            </Button>
          </div>
        )}
      </div>
      <div className="relative h-72 sm:h-[360px]">
        <Line
          ref={ref}
          aria-label={`Rating over time. Latest rating ${points[last].y}. Rating changes listed below.`}
          plugins={[bands]}
          options={options}
          data={{
            datasets: [
              {
                data: points,
                label: "Rating",
                tension: 0,
                fill: false,
                borderColor: gold,
                borderWidth: 3,
                pointBackgroundColor: "#fff",
                pointBorderWidth: 2.5,
                pointBorderColor: ({ dataIndex }) =>
                  dataIndex === last ? "#f43f5e" : gold,
                pointRadius: ({ dataIndex }) =>
                  dataIndex === last ? 5 : points.length > 100 ? 2 : 4,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: "#fff",
                pointHitRadius: 10,
                clip: 8,
              },
            ],
          }}
        />
      </div>
    </>
  );
}
