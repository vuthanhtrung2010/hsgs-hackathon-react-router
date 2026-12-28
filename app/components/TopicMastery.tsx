import { useState } from "react";
import { Link } from "react-router";
import {
  BookOpen,
  Headphones,
  Leaf,
  Globe2,
  GraduationCap,
  Languages,
  Plane,
  Palette,
  Monitor,
  ChevronRight,
  ChevronDown,
  Check,
  ArrowRight,
} from "lucide-react";
import { BooksIcon } from "./LibraryArt";

type Counts = { total: number; completed: number };
export type CourseProgress = Counts & {
  courseId: string;
  topics: (Counts & { name: string })[];
};
const icons: Record<string, typeof BookOpen> = {
  reading: BookOpen,
  listening: Headphones,
  environment: Leaf,
  language: Languages,
  travel: Plane,
  education: GraduationCap,
  technology: Monitor,
  art: Palette,
};
const colors = [
  "#159ddf",
  "#9559ed",
  "#f69a13",
  "#28b582",
  "#e65b91",
  "#5876ee",
];
function Bar({ completed, total }: Counts) {
  return (
    <span
      className="block h-2.5 overflow-hidden rounded-full bg-foreground/10"
      aria-hidden
    >
      <span
        className="h-full rounded-full bg-current pt-0.5 motion-safe:transition-[width]"
        style={{
          width: (completed / total) * 100 + "%",
          display: completed ? "block" : "none",
        }}
      >
        <span className="mx-1 block h-0.5 rounded-full bg-white/35" />
      </span>
    </span>
  );
}

export default function TopicMastery({
  progress,
  userId,
}: {
  progress: CourseProgress;
  userId: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const { completed, total, topics, courseId } = progress;
  const href = (topic?: string) =>
    "/user/" +
    encodeURIComponent(userId) +
    "/unsolved?" +
    new URLSearchParams({ course: courseId, ...(topic ? { topic } : {}) });
  const sorted = [...topics].sort(
    (a, b) =>
      Number(a.total === a.completed) - Number(b.total === b.completed) ||
      b.completed / b.total - a.completed / a.total ||
      b.total - a.total ||
      a.name.localeCompare(b.name),
  );
  return (
    <section
      aria-label="Topic mastery"
      className="rounded-2xl border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <BooksIcon className="size-8" />
          Topic mastery
        </h2>
        {total > completed ? (
          <Link
            className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
            to={href()}
          >
            {total - completed} left in this course <ArrowRight size={16} />
          </Link>
        ) : (
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            Course complete!
          </span>
        )}
      </div>
      <div className="mt-4 mb-2 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          <strong className="text-foreground">
            {completed} of {total}
          </strong>{" "}
          quizzes completed
        </span>
        <strong className="text-primary">
          {completed === total
            ? 100
            : Math.min(99, Math.round((completed * 100) / total))}
          %
        </strong>
      </div>
      <div className="text-primary">
        <Bar {...progress} />
      </div>
      {topics.length > 0 && (
        <>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {sorted.slice(0, expanded ? undefined : 4).map((item, i) => {
              const Icon = icons[item.name.toLowerCase()] ?? Globe2;
              const remaining = item.total - item.completed;
              const color = remaining ? colors[i % colors.length] : "#58b619";
              const content = (
                <>
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-[14px] text-white shadow-[inset_0_-3px_0_#0002]"
                    style={{ background: color }}
                  >
                    <Icon size={22} strokeWidth={2.4} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="mb-2 flex flex-wrap items-center justify-between gap-x-2">
                      <span className="text-sm font-bold wrap-anywhere">
                        {item.name}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.completed}/{item.total}
                      </span>
                    </span>
                    <span className="block" style={{ color }}>
                      <Bar {...item} />
                    </span>
                  </span>
                  <span className="flex items-center gap-0.5 text-xs font-bold">
                    {remaining ? (
                      <>
                        {remaining} left
                        <ChevronRight
                          size={15}
                          className="text-muted-foreground motion-safe:group-hover:translate-x-0.5"
                        />
                      </>
                    ) : (
                      <>
                        <Check size={16} className="text-emerald-500" />
                        Done
                      </>
                    )}
                  </span>
                </>
              );
              const classes =
                "group flex items-center gap-3 rounded-2xl border p-3 sm:p-4";
              return remaining ? (
                <Link
                  key={item.name}
                  to={href(item.name)}
                  className={
                    classes +
                    " transition-colors hover:border-primary/50 hover:bg-primary/5"
                  }
                >
                  {content}
                </Link>
              ) : (
                <div key={item.name} className={classes}>
                  {content}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>A quiz can count toward several topics.</p>
            {topics.length > 4 && (
              <button
                aria-expanded={expanded}
                className="inline-flex items-center gap-1 py-1.5 font-bold text-primary"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Show fewer" : "All " + topics.length + " topics"}
                <ChevronDown
                  size={16}
                  className={expanded ? "rotate-180" : ""}
                />
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
