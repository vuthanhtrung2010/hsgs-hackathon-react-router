import { ChartSkeleton } from "./Loading";
import { useEffect, useMemo, useState } from "react";
import type { Course } from "~/lib/server-actions/users";
import type RatingPlot from "./RatingPlot.client";

export default function RatingChart({
  ratingChanges,
}: Pick<Course, "ratingChanges">) {
  const [Plot, setPlot] = useState<typeof RatingPlot | null>(null);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const points = useMemo(
    () =>
      ratingChanges
        .map(({ date, rating, quizName, change }) => ({
          x: new Date(date).getTime(),
          y: rating,
          quizName,
          change,
        }))
        .filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))
        .sort((a, b) => a.x - b.x),
    [ratingChanges],
  );

  useEffect(() => {
    import("./RatingPlot.client")
      .then(({ default: Component }) => setPlot(() => Component))
      .catch(() => setFailed(true));
  }, []);

  if (!points.length)
    return (
      <p className="text-sm text-muted-foreground">
        No valid rating dates available.
      </p>
    );

  return (
    <>
      {Plot ? (
        <Plot points={points} />
      ) : failed ? (
        <p
          role="status"
          className="grid h-72 place-items-center text-sm text-muted-foreground"
        >
          Chart unavailable. View the ratings below.
        </p>
      ) : (
        <div className="h-72">
          <ChartSkeleton />
        </div>
      )}
      <details
        className="mt-4 text-sm"
        onToggle={(event) => setExpanded(event.currentTarget.open)}
      >
        <summary className="cursor-pointer text-muted-foreground hover:text-primary">
          Rating changes ({points.length})
        </summary>
        {expanded && (
          <div className="mt-2 max-h-64 overflow-auto">
            <table className="w-full text-right tabular-nums">
              <thead className="sticky top-0 bg-card">
                <tr>
                  <th className="text-left">
                    {points.some((p) => p.quizName) ? "Quiz and date" : "Date"}
                  </th>
                  <th>Rating</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {points
                  .map(({ x, y, quizName, change }, i) => {
                    const delta = change ?? (i ? y - points[i - 1].y : null);
                    return (
                      <tr key={i} className="border-t">
                        <td className="py-2 pr-3 text-left wrap-anywhere">
                          {quizName && (
                            <div className="font-medium">{quizName}</div>
                          )}
                          <time
                            className="text-xs text-muted-foreground"
                            dateTime={new Date(x).toISOString()}
                          >
                            {new Date(x).toLocaleString()}
                          </time>
                        </td>
                        <td>{y}</td>
                        <td
                          className={
                            delta
                              ? delta > 0
                                ? "pl-3 text-green-700 dark:text-green-400"
                                : "pl-3 text-red-600 dark:text-red-400"
                              : "pl-3"
                          }
                        >
                          {delta === null
                            ? "—"
                            : delta > 0
                              ? "+" + delta
                              : delta}
                        </td>
                      </tr>
                    );
                  })
                  .reverse()}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </>
  );
}
