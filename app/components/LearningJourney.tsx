import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { format, parseISO, isSameDay } from "date-fns";
import { ArrowRight, ChevronRight, ExternalLink, Route } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { getAchievements, type Milestone } from "~/lib/achievements";
import type { ActivitySubmission } from "~/lib/daily-activity";
import Achievements, { artwork } from "./Achievements";
import ActivityHeatmap from "./ActivityHeatmap";
import ProfileLandscape from "./ProfileLandscape";
import { ActiveDaysIcon } from "./ActivityStatIcons";

export interface PracticeSubmission extends ActivitySubmission {
  id: number;
  quizName: string;
  score: number;
  maxScore: number;
  topics?: string[];
  submissionUrl?: string;
}

function MilestoneLabel({ event }: { event: Milestone }) {
  const Icon = event.kind === "badge" ? artwork[event.item.name][0] : null;
  return (
    <div className="flex min-w-0 items-center gap-3">
      {event.kind === "theme" ? (
        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg">
          <ProfileLandscape theme={event.item} />
        </div>
      ) : (
        Icon && <Icon className="size-10 shrink-0" />
      )}
      <div className="min-w-0 text-left">
        <div className="text-sm font-bold">{event.item.name}</div>
        <div className="text-xs text-muted-foreground">
          {event.kind === "theme"
            ? `Theme unlocked · ${event.item.label}`
            : `Badge earned · ${event.item.description}`}
        </div>
      </div>
    </div>
  );
}

function Timeline({
  events,
  onDay,
}: {
  events: Milestone[];
  onDay: (date: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const byDate = new Map<string, Milestone[]>();
  for (const event of events)
    byDate.set(event.date, [...(byDate.get(event.date) ?? []), event]);
  const groups = Array.from(byDate);
  if (!groups.length) return null;
  return (
    <section
      aria-label="Learning journey"
      className="min-w-0 rounded-2xl border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Route aria-hidden className="size-6 text-primary" /> Learning journey
        </h2>
        {groups.length > 3 && (
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={expanded}
            className="text-primary"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Show recent" : `All ${events.length} milestones`}
          </Button>
        )}
      </div>
      <ol className="mt-3">
        {(expanded ? groups : groups.slice(0, 3)).map(([date, items]) => (
          <li
            key={date}
            className="relative before:absolute before:inset-y-0 before:left-[7px] before:w-0.5 before:bg-primary/20 first:before:top-6 last:before:bottom-[calc(100%-1.5rem)]"
          >
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => onDay(date)}
              className="group relative grid w-full gap-2 rounded-xl py-3 pr-6 pl-8 text-left hover:bg-primary/5 sm:grid-cols-[9rem_1fr]"
            >
              <span className="absolute left-0 top-4 size-4 rounded-full border-4 border-card bg-primary ring-1 ring-primary/30" />
              <time
                className="text-sm font-semibold text-primary"
                dateTime={date}
              >
                {format(parseISO(date), "MMM d, yyyy")}
              </time>
              <div className="grid gap-3">
                {items.map((event) => (
                  <MilestoneLabel key={event.item.name} event={event} />
                ))}
              </div>
              <ChevronRight
                aria-hidden
                className="absolute right-1 top-1/2 size-4 -translate-y-1/2 text-muted-foreground group-hover:text-primary"
              />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function DayDetails({
  date,
  submissions,
  events,
  userId,
}: {
  date: string;
  submissions: PracticeSubmission[];
  events: Milestone[];
  userId: string;
}) {
  const day = parseISO(date);
  const entries = submissions
    .filter((s) => isSameDay(new Date(s.submittedAt), day))
    .sort((a, b) => Date.parse(a.submittedAt) - Date.parse(b.submittedAt));
  const earned = events.filter((e) => e.date === date);
  return (
    <>
      <div className="flex items-center gap-3 pr-5">
        <ActiveDaysIcon className="size-11 shrink-0" />
        <div>
          <DialogTitle>{format(day, "EEEE, MMM d, yyyy")}</DialogTitle>
          <DialogDescription>
            {entries.length} {entries.length === 1 ? "quiz" : "quizzes"}{" "}
            completed
          </DialogDescription>
        </div>
      </div>
      {earned.length > 0 && (
        <div className="relative grid gap-3 rounded-xl border border-primary/15 bg-primary/5 p-3">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden overflow-clip rounded-xl motion-safe:block"
          >
            {Array.from({ length: 20 }, (_, i) => (
              <i
                key={i}
                className="badge-spark absolute h-2 w-1 rounded-sm"
                style={{
                  left: i * 5 + 2 + "%",
                  animationDelay: ((i * 73) % 300) + "ms",
                  backgroundColor: ["#eaa017", "#9072fb", "#ef6996", "#13b98c"][
                    i % 4
                  ],
                }}
              />
            ))}
          </div>
          {earned.map((event) => (
            <MilestoneLabel key={event.item.name} event={event} />
          ))}
        </div>
      )}
      {entries.length ? (
        <ol className="divide-y rounded-xl border">
          {entries.map((s) => {
            const graded =
              Number.isFinite(s.score) &&
              Number.isFinite(s.maxScore) &&
              s.maxScore > 0;
            return (
              <li
                key={s.id}
                className="flex items-start justify-between gap-3 p-3"
              >
                <div className="min-w-0">
                  {s.submissionUrl && /^https?:\/\//i.test(s.submissionUrl) ? (
                    <a
                      className="text-sm font-bold text-primary hover:underline wrap-anywhere"
                      href={s.submissionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {s.quizName}{" "}
                      <ExternalLink className="inline size-3.5" aria-hidden />
                      <span className="sr-only">
                        {" "}
                        View submission on Canvas
                      </span>
                    </a>
                  ) : (
                    <b className="text-sm wrap-anywhere">{s.quizName}</b>
                  )}
                  <div className="mt-1 text-xs text-muted-foreground wrap-anywhere">
                    <time dateTime={s.submittedAt}>
                      {format(new Date(s.submittedAt), "h:mm a")}
                    </time>
                    {s.topics?.length ? ` · ${s.topics.join(" · ")}` : ""}
                  </div>
                </div>
                <div className="shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                  {graded ? (
                    <>
                      <b className="block text-base text-foreground">
                        {Math.round((s.score / s.maxScore) * 100)}%
                      </b>
                      {s.score} / {s.maxScore}
                    </>
                  ) : (
                    "Ungraded"
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rounded-xl bg-muted p-5 text-center text-sm text-muted-foreground">
          No quizzes recorded for this course that day.
        </p>
      )}
      <Button asChild variant="outline">
        <Link to={`/user/${userId}/submissions`}>
          View all submissions <ArrowRight aria-hidden />
        </Link>
      </Button>
    </>
  );
}

export default function LearningJourney({
  submissions,
  userId,
}: {
  submissions: PracticeSubmission[];
  userId: string;
}) {
  const summary = useMemo(() => getAchievements(submissions), [submissions]);
  const [day, setDay] = useState<string>();
  const opener = useRef<HTMLElement | null>(null);
  function open(date: string) {
    opener.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setDay(date);
  }
  return (
    <>
      <ActivityHeatmap submissions={submissions} onDay={open} />
      <Achievements summary={summary} onDay={open} />
      <Timeline events={summary.milestones} onDay={open} />
      <Dialog
        open={!!day}
        onOpenChange={(value) => {
          if (!value) setDay(undefined);
        }}
      >
        <DialogContent
          className="max-h-[85dvh] overflow-auto rounded-2xl p-4 sm:p-6"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener.current?.focus({ preventScroll: true });
          }}
        >
          {day && (
            <DayDetails
              date={day}
              events={summary.milestones}
              submissions={submissions}
              userId={userId}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
