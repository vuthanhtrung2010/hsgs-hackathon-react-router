import Mascot from "./Mascot";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import {
  Trophy,
  Users,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Activity,
  Quote,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { usePinnedProfile } from "./ProfilePin";
import { HugeiconsIcon } from "@hugeicons/react";
import PinIcon from "@hugeicons/core-free-icons/PinIcon";
import LeaderboardPodium, { RankMedal } from "./LeaderboardPodium";
import { QuizzesIcon } from "./ActivityStatIcons";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { getRatingTitle, type RatingThresholds } from "~/lib/rating";
import RatingDisplay from "~/components/RatingDisplay";
import NameDisplay from "~/components/NameDisplay";
import StreakFlame from "~/components/StreakFlame";
import {
  filterLeaderboardUsers,
  rankLeaderboardUsers,
  type LeaderboardUser,
  type SortField,
  type SortOrder,
} from "~/lib/leaderboard-utils";
import "~/styles/rating.css";
import "~/styles/leaderboard.css";
import "katex/dist/katex.min.css";

const USERS_PER_PAGE = 50;

export interface ProcessedAnnouncement {
  id: string;
  title: string;
  content: string;
  processedContent?: string;
  createdAt: string | Date;
  [key: string]: any;
}

export interface RecentSubmission {
  id: string | number;
  submittedAt: Date | string;
  userName: string;
  userShortName: string;
  userId: number | string;
  quizName: string;
}

export interface LeaderboardViewProps {
  title: ReactNode;
  subtitle?: ReactNode;
  courseQuote?: string | null;
  quoteAuthor?: string | null;
  showDebt?: boolean;
  showStreak?: boolean;
  users: LeaderboardUser[];
  recentSubmissions: RecentSubmission[];
  announcements: ProcessedAnnouncement[];
  ratingThresholds?: RatingThresholds;
  customRatingThresholds?: boolean;
}

function dateLabel(value: Date | string, withTime = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    ...(withTime
      ? { hour: "2-digit", minute: "2-digit" }
      : { year: "numeric" }),
  });
}

function dateTime(value: Date | string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export default function LeaderboardView({
  title,
  subtitle,
  courseQuote,
  quoteAuthor,
  showDebt = false,
  showStreak = false,
  users,
  recentSubmissions,
  announcements,
  ratingThresholds,
}: LeaderboardViewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>("rating");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [search, setSearch] = useState("");
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/ranking/")) {
      try {
        sessionStorage.setItem("lastLeaderboardPath", pathname);
      } catch {}
    }
  }, [pathname]);
  const ranked = useMemo(
    () => rankLeaderboardUsers(users, sortField, sortOrder),
    [users, sortField, sortOrder],
  );
  const pinnedId = usePinnedProfile();
  const pinned =
    pinnedId && !search.trim()
      ? ranked.find((user) => String(user.id) === pinnedId)
      : undefined;
  const leaders = ranked.slice(0, 3);
  const matches = useMemo(
    () => filterLeaderboardUsers(ranked, search),
    [ranked, search],
  );
  const quizzesCompleted = users.reduce(
    (total, user) => total + (user.course?.quizzesCompleted ?? 0),
    0,
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / USERS_PER_PAGE));
  const page = Math.min(currentPage, totalPages);
  const startIndex = (page - 1) * USERS_PER_PAGE;
  const currentUsers = matches.slice(startIndex, startIndex + USERS_PER_PAGE);
  // Keep the actual row in rank order. On other pages, anchor it at the
  // nearest end without changing the page boundaries or student positions.
  if (pinned && pinned.position <= startIndex) currentUsers.unshift(pinned);
  if (pinned && pinned.position > startIndex + USERS_PER_PAGE)
    currentUsers.push(pinned);

  const announcement = announcements.length
    ? announcements[announcementIndex % announcements.length]
    : undefined;

  useEffect(() => {
    setCurrentPage(1);
  }, [users, sortField, sortOrder, search]);

  const handleSort = (field: SortField) => {
    setSortOrder(sortField === field && sortOrder === "desc" ? "asc" : "desc");
    setSortField(field);
  };
  const sortIcon = (field: SortField) =>
    sortField !== field ? (
      <ArrowUpDown className="size-3.5 opacity-50" aria-hidden="true" />
    ) : sortOrder === "asc" ? (
      <ArrowUp className="size-3.5 text-primary" aria-hidden="true" />
    ) : (
      <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
    );
  const rating = (user: LeaderboardUser) => {
    const value = user.course?.rating ?? 1500;
    return value === 0 || value === 1500 ? (
      <span className="text-xs font-normal text-muted-foreground">Unrated</span>
    ) : (
      <RatingDisplay
        rating={Math.round(value)}
        thresholds={ratingThresholds}
        className="tabular-nums"
      />
    );
  };
  const boardCourseId = users[0]?.course?.courseId;
  const studentLink = (id: number | string, courseId?: number | string) => {
    const params = new URLSearchParams();
    const cid = courseId ?? boardCourseId;
    if (cid !== undefined && cid !== null && String(cid) !== "") {
      params.set("courseId", String(cid));
    }
    if (pathname.startsWith("/ranking/")) {
      params.set("from", pathname);
    }
    const qs = params.toString();
    return qs ? `/user/${id}?${qs}` : `/user/${id}`;
  };
  const student = (user: LeaderboardUser) => (
    <Link
      to={studentLink(user.id, user.course?.courseId)}
      title={getRatingTitle(
        Math.round(user.course?.rating ?? 1500),
        ratingThresholds,
      )}
      className="group flex min-h-7 sm:min-h-10 min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
    >
      {user === pinned && (
        <>
          <HugeiconsIcon
            icon={PinIcon}
            size={18}
            strokeWidth={2}
            aria-hidden
            className="shrink-0 text-primary"
          />
          <span className="sr-only">Pinned profile</span>
        </>
      )}
      <span className="min-w-0 break-words text-sm font-medium leading-relaxed group-hover:underline [overflow-wrap:anywhere]">
        <NameDisplay
          name={user.name}
          rating={Math.round(user.course?.rating ?? 1500)}
          thresholds={ratingThresholds}
        />
      </span>
      <ArrowUpRight
        className="hidden size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 lg:block"
        aria-hidden="true"
      />
    </Link>
  );

  const streakBadge = (user: LeaderboardUser) => {
    if (user.course?.courseCompleted) {
      return (
        <span
          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          title="Course completed — streak no longer needed"
        >
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          Done
        </span>
      );
    }
    const streak = user.course?.streak ?? 0;
    const isActive = streak > 0;
    return (
      <span
        className={`inline-flex items-center gap-1 tabular-nums text-sm font-semibold ${
          isActive
            ? "text-orange-500 dark:text-orange-400"
            : "text-muted-foreground font-normal"
        }`}
        title={isActive ? `${streak}-day streak` : "No active streak"}
      >
        <StreakFlame active={isActive} className="size-5 shrink-0" />
        {streak}
      </span>
    );
  };

  const columns: { field: SortField; label: string; className: string }[] = [
    { field: "name", label: "Student", className: "" },
    { field: "rating", label: "Rating", className: "w-28" },
    { field: "quizzes", label: "Quizzes", className: "w-24" },
    ...(showStreak
      ? [{ field: "streak" as const, label: "Streak", className: "w-24" }]
      : []),
    ...(showDebt
      ? [{ field: "debt" as const, label: "Debt", className: "w-20" }]
      : []),
  ];

  return (
    <div className="leaderboard-view mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
      <header className="relative isolate mb-6 flex flex-col items-center overflow-hidden rounded-3xl border border-primary/15 bg-linear-to-br from-[#f2eeff] to-[#e0dbff] lg:flex-row lg:justify-between lg:px-6 dark:from-[#292344] dark:to-[#3d316f]">
        {leaders.length > 0 && (
          <div aria-hidden className="podium-sky absolute inset-0 -z-10" />
        )}
        <div className="w-full min-w-0 px-5 pt-6 pb-5 sm:px-8 lg:px-4 lg:py-8">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-primary">
            <Trophy
              className="size-5 text-amber-600 dark:text-amber-400"
              aria-hidden
            />
            Leaderboard
          </p>
          <h1 className="wrap-anywhere text-2xl font-extrabold tracking-tight sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-5 text-primary" aria-hidden />
              <strong>{users.length.toLocaleString()}</strong>{" "}
              {users.length === 1 ? "student" : "students"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <QuizzesIcon className="size-5" />
              <strong>{quizzesCompleted.toLocaleString()}</strong>{" "}
              {quizzesCompleted === 1 ? "quiz" : "quizzes"} completed
            </span>
          </div>
        </div>
        {leaders.length > 0 && (
          <LeaderboardPodium leaders={leaders} field={sortField} />
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
        <section
          aria-label="Student rankings"
          className="min-w-0 overflow-clip rounded-2xl border border-border bg-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-lg font-bold">Class standings</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {sortField === "rating" && sortOrder === "desc"
                  ? "Highest rated first"
                  : `Sorted by ${sortField === "name" ? "student name" : sortField} · ${sortOrder === "asc" ? "ascending" : "descending"}`}
              </p>
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="sm:hidden">
                  <ArrowUpDown aria-hidden="true" />
                  Sort
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-52 p-1.5">
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  Sort standings by
                </p>
                {columns.map(({ field, label }) => (
                  <Button
                    key={field}
                    variant="ghost"
                    onClick={() => handleSort(field)}
                    className="w-full justify-between"
                  >
                    {label}
                    {sortIcon(field)}
                  </Button>
                ))}
              </PopoverContent>
            </Popover>
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden
                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search by name or ID"
                placeholder="Search by name or ID"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="rounded-xl bg-background pl-9 shadow-none"
              />
            </div>
          </div>
          {search.trim() && (
            <p
              role="status"
              className="border-b px-5 py-2 text-xs text-muted-foreground"
            >
              {matches.length} of {users.length} students
            </p>
          )}
          {users.length && !matches.length ? (
            <div className="p-8 text-center">
              <Mascot place={2} className="relative mx-auto mb-3 w-20" />
              <p className="text-sm font-semibold">No matching students</p>
              <Button variant="link" onClick={() => setSearch("")}>
                Clear search
              </Button>
            </div>
          ) : users.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Users
                className="mx-auto mb-4 size-7 text-muted-foreground"
                aria-hidden="true"
              />
              <h3 className="text-sm font-medium">No students ranked yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Student rankings will appear here when members join this
                leaderboard.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden sm:block">
                <table className="w-full table-fixed text-sm max-xl:[&_td]:px-2 max-xl:[&_th]:px-2">
                  <caption className="sr-only">
                    Student standings. Ranks follow the current sort order
                    across the full class.
                  </caption>
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th
                        scope="col"
                        className="w-16 px-4 text-center text-xs font-medium text-muted-foreground"
                      >
                        Rank
                      </th>
                      {columns.map(({ field, label, className }) => (
                        <th
                          key={field}
                          scope="col"
                          aria-sort={
                            sortField === field
                              ? sortOrder === "asc"
                                ? "ascending"
                                : "descending"
                              : undefined
                          }
                          className={`px-4 text-left text-xs font-medium text-muted-foreground ${className}`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSort(field)}
                            className="flex min-h-12 w-full items-center gap-2 hover:text-foreground"
                          >
                            {label}
                            {sortIcon(field)}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {currentUsers.map((user) => (
                      <tr
                        key={user.id}
                        data-student-id={user.id}
                        className={
                          user === pinned
                            ? "pinned-standing"
                            : "transition-colors hover:bg-primary/5"
                        }
                      >
                        <td className="px-4 py-2 text-center">
                          <RankMedal place={user.position} />
                        </td>
                        <td className="px-4 py-2">{student(user)}</td>
                        <td className="px-4 py-3 font-medium">
                          {rating(user)}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          {(
                            user.course?.quizzesCompleted ?? 0
                          ).toLocaleString()}
                        </td>
                        {showStreak && (
                          <td className="px-4 py-3">{streakBadge(user)}</td>
                        )}
                        {showDebt && (
                          <td className="break-words px-4 py-3 text-xs tabular-nums text-destructive">
                            {(user.course?.debt ?? 0).toLocaleString()}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul
                className="divide-y divide-border sm:hidden"
                aria-label="Student standings"
              >
                {currentUsers.map((user) => (
                  <li
                    key={user.id}
                    data-student-id={user.id}
                    className={`flex items-start gap-2 px-3 py-3 ${user === pinned ? "pinned-standing" : ""}`}
                  >
                    <RankMedal place={user.position} />
                    <div className="min-w-0 flex-1">
                      {student(user)}
                      <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 items-center text-xs text-muted-foreground">
                        <span className="tabular-nums">
                          {(
                            user.course?.quizzesCompleted ?? 0
                          ).toLocaleString()}{" "}
                          quizzes
                        </span>
                        {showStreak && (
                          <span className="inline-flex align-middle">
                            {streakBadge(user)}
                          </span>
                        )}
                        {showDebt && (
                          <span className="text-destructive">
                            Debt: {(user.course?.debt ?? 0).toLocaleString()}
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="shrink-0 pt-1 text-sm">
                      {rating(user)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {totalPages > 1 && (
            <nav
              aria-label="Ranking pages"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5"
            >
              <span className="text-xs tabular-nums text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Previous ranking page"
                  disabled={page === 1}
                  onClick={() => setCurrentPage(page - 1)}
                >
                  <ChevronLeft aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Next ranking page"
                  disabled={page === totalPages}
                  onClick={() => setCurrentPage(page + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            </nav>
          )}
          <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:px-5">
            Select a student to explore their profile and progress.
          </p>
        </section>

        <aside aria-label="Class updates" className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
              <Megaphone className="size-5 text-primary" aria-hidden="true" />
              <h2 className="font-bold">Announcements</h2>
              {announcements.length > 0 && (
                <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                  {announcements.length}
                </span>
              )}
            </div>
            {announcement ? (
              <div className="p-5">
                <time
                  dateTime={dateTime(announcement.createdAt)}
                  className="text-xs text-muted-foreground"
                >
                  {dateLabel(announcement.createdAt)}
                </time>
                <h3 className="mt-2 break-words text-sm font-semibold leading-relaxed">
                  {announcement.title}
                </h3>
                <div
                  className="ranking-announcement mt-3 min-w-0 break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere] [&_a]:text-primary [&_a]:underline [&_img]:max-w-full [&_pre]:max-w-full [&_pre]:overflow-x-auto"
                  dangerouslySetInnerHTML={{
                    __html:
                      announcement.processedContent || "<p>No content.</p>",
                  }}
                />
                {announcements.length > 1 && (
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8 rounded-lg"
                      aria-label="Previous announcement"
                      onClick={() =>
                        setAnnouncementIndex(
                          (index) =>
                            (index - 1 + announcements.length) %
                            announcements.length,
                        )
                      }
                    >
                      <ChevronLeft aria-hidden="true" />
                    </Button>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {(announcementIndex % announcements.length) + 1} of{" "}
                      {announcements.length}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8 rounded-lg"
                      aria-label="Next announcement"
                      onClick={() =>
                        setAnnouncementIndex(
                          (index) => (index + 1) % announcements.length,
                        )
                      }
                    >
                      <ChevronRight aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="px-5 py-6">
                <p className="text-sm text-muted-foreground">
                  No announcements yet.
                </p>
              </div>
            )}
          </section>
          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
              <Activity className="size-5 text-primary" aria-hidden="true" />
              <h2 className="font-bold">Recent submissions</h2>
            </div>
            {recentSubmissions.length ? (
              <ul className="divide-y divide-border px-5">
                {recentSubmissions.map((submission) => (
                  <li key={submission.id} className="flex gap-3 py-3">
                    <QuizzesIcon className="mt-1 size-6 shrink-0" />
                    <div className="min-w-0">
                      <Link
                        to={studentLink(submission.userId)}
                        className="inline-flex max-w-full items-center break-words text-sm font-medium hover:text-primary hover:underline [overflow-wrap:anywhere]"
                      >
                        {submission.userName}
                      </Link>
                      <p className="mt-0.5 break-words text-xs leading-relaxed text-muted-foreground">
                        {submission.quizName}
                      </p>
                      <time
                        dateTime={dateTime(submission.submittedAt)}
                        className="mt-1 block text-xs tabular-nums text-muted-foreground"
                      >
                        {dateLabel(submission.submittedAt, true)}
                      </time>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm leading-relaxed text-muted-foreground">
                No recent submissions. The next completed exercise will appear
                here.
              </p>
            )}
          </section>
          {courseQuote && (
            <figure className="rounded-2xl border border-primary/10 bg-secondary/50 p-5">
              <Quote className="mb-3 size-5 text-primary" aria-hidden="true" />
              <blockquote className="break-words text-base font-medium leading-relaxed text-foreground">
                {courseQuote}
              </blockquote>
              {quoteAuthor && (
                <figcaption className="mt-4 text-xs text-muted-foreground">
                  — {quoteAuthor}
                </figcaption>
              )}
            </figure>
          )}
        </aside>
      </div>
    </div>
  );
}
