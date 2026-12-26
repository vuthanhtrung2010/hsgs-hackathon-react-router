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
        .map(({ date, rating }) => ({ x: new Date(date).getTime(), y: rating }))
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
      ) : (
        <p
          role="status"
          className="grid h-72 place-items-center text-sm text-muted-foreground"
        >
          {failed
            ? "Chart unavailable. View the ratings below."
            : "Loading chart…"}
        </p>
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
                  <th className="text-left">Date</th>
                  <th>Rating</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {points
                  .map(({ x, y }, i) => {
                    const delta = i ? y - points[i - 1].y : null;
                    return (
                      <tr key={i} className="border-t">
                        <td className="py-2 text-left">
                          {new Date(x).toLocaleString()}
                        </td>
                        <td>{y}</td>
                        <td>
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
