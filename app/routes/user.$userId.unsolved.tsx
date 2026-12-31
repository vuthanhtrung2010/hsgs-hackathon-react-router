import QuestionCount from "~/components/QuestionCount";
import { useCallback, useEffect, useMemo, useState } from "react";
import { data } from "react-router";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import CourseSelector from "~/components/CourseSelector";
import RatingDisplay from "~/components/RatingDisplay";
import UserProfileTabs from "~/components/UserProfileTabs";
import {
  defaultUnsolvedFilters,
  filterUnsolvedExercises,
} from "~/lib/unsolved-filters";
import { Config } from "~/config";
import "~/styles/rating.css";
import type { Route } from "./+types/user.$userId.unsolved";

const EXERCISES_PER_PAGE = 25;

type SortField = "name" | "rating" | "course" | "submissions";
type SortOrder = "asc" | "desc";

interface UnsolvedExercise {
  id: number;
  quizId: string;
  quizName: string;
  questionCount?: number | null;
  courseId: string;
  courseName: string;
  types: string[];
  rating: number;
  submissionCount: number;
  canvasUrl: string;
}

interface CourseOption {
  id: string;
  name: string;
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const { userId } = params;
  const search = new URL(request.url).searchParams;

  const url = new URL(
    `/api/users/details/${userId}/unsolved`,
    process.env.VITE_API_BASE_URL ||
      import.meta.env.VITE_API_BASE_URL ||
      "https://api.example.com",
  );

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw data("User not found", { status: 404 });
    }
    throw data("Failed to fetch unsolved exercises", {
      status: response.status,
    });
  }

  const responseData = await response.json();

  if (responseData.error) {
    throw data(responseData.error, { status: 500 });
  }

  return {
    initialCourse: search.get("course") || "all",
    initialTopic: search.get("topic"),
    unsolved: (responseData.unsolved ?? []) as UnsolvedExercise[],
    courses: (responseData.courses ?? []) as CourseOption[],
    solvedCount: (responseData.solvedCount ?? 0) as number,
    totalQuestions: (responseData.totalQuestions ?? 0) as number,
    userId,
  };
}

export function meta({ params }: Route.MetaArgs): Route.MetaDescriptors {
  return [
    {
      title: `Unsolved exercises (${params.userId}) - ${Config.siteDescription}`,
    },
    {
      name: "description",
      content: `Browse unsolved exercises for user ${params.userId} and jump directly to the LMS.`,
    },
  ];
}

export default function UserUnsolvedRoute({
  loaderData,
}: Route.ComponentProps) {
  return (
    <UnsolvedExercisesView
      key={JSON.stringify([
        loaderData.userId,
        loaderData.initialCourse,
        loaderData.initialTopic,
      ])}
      {...loaderData}
    />
  );
}

function UnsolvedExercisesView({
  initialCourse,
  initialTopic,
  unsolved,
  courses,
  solvedCount,
  totalQuestions,
  userId,
}: Route.ComponentProps["loaderData"]) {
  const [filters, setFilters] = useState({
    ...defaultUnsolvedFilters,
    course: courses.some((c) => c.id === initialCourse) ? initialCourse : "all",
    topics: initialTopic ? [initialTopic] : [],
  });
  const [sortField, setSortField] = useState<SortField>("rating");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const courseOptions = useMemo(
    () => [{ id: "all", name: "All courses" }, ...courses],
    [courses],
  );

  const availableTopics = useMemo(() => {
    const topicSet = new Set<string>();
    unsolved.forEach((exercise) => {
      exercise.types.forEach((topic) => topicSet.add(topic));
    });
    return Array.from(topicSet).sort();
  }, [unsolved]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder(field === "rating" ? "asc" : "asc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="size-3.5 opacity-50" aria-hidden="true" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="size-3.5 text-primary" aria-hidden="true" />
    ) : (
      <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
    );
  };

  const sortExercises = useCallback(
    (items: UnsolvedExercise[]) => {
      return [...items].sort((a, b) => {
        let comparison = 0;
        switch (sortField) {
          case "name":
            comparison = a.quizName.localeCompare(b.quizName);
            break;
          case "rating":
            comparison = a.rating - b.rating;
            break;
          case "course":
            comparison = a.courseName.localeCompare(b.courseName);
            break;
          case "submissions":
            comparison = a.submissionCount - b.submissionCount;
            break;
        }
        return sortOrder === "asc" ? comparison : -comparison;
      });
    },
    [sortField, sortOrder],
  );

  const filteredExercises = useMemo(
    () => sortExercises(filterUnsolvedExercises(unsolved, filters)),
    [unsolved, filters, sortExercises],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredExercises.length / EXERCISES_PER_PAGE);
  const startIndex = (currentPage - 1) * EXERCISES_PER_PAGE;
  const endIndex = startIndex + EXERCISES_PER_PAGE;
  const currentExercises = filteredExercises.slice(startIndex, endIndex);

  const completionPct =
    totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

  const hasActiveFilters = Boolean(
    filters.query || filters.course !== "all" || filters.topics.length > 0,
  );

  const toggleTopic = (topic: string) => {
    setFilters((prev) => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter((t) => t !== topic)
        : [...prev.topics, topic],
    }));
  };

  const resetFilters = () => setFilters(defaultUnsolvedFilters);

  const topicBadges = (types: string[]) => (
    <div className="flex flex-wrap gap-1.5">
      {types.map((type) => (
        <Badge
          key={type}
          variant="secondary"
          className="max-w-full rounded-md bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground"
        >
          <span className="truncate" title={type}>
            {type}
          </span>
        </Badge>
      ))}
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto py-8 px-4">
      <div className="space-y-6">
        <div className="space-y-4">
          <UserProfileTabs userId={userId} activeTab="unsolved" />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Unsolved exercises
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick an exercise you haven&apos;t completed yet and open it
                directly on the LMS.
              </p>
            </div>
            {hasActiveFilters ? (
              <div
                role="status"
                className="rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary wrap-anywhere"
              >
                {filteredExercises.length}{" "}
                {filteredExercises.length === 1 ? "quiz" : "quizzes"} left
                {filters.topics.length === 1
                  ? " in " + filters.topics[0]
                  : " with these filters"}
              </div>
            ) : (
              totalQuestions > 0 && (
                <div className="flex items-center gap-4 rounded-xl border bg-card px-4 py-2.5 text-sm tabular-nums">
                  <div>
                    <span className="text-muted-foreground">Remaining </span>
                    <strong className="text-foreground">
                      {unsolved.length}
                    </strong>
                  </div>
                  <div className="h-4 w-px bg-border" aria-hidden="true" />
                  <div>
                    <span className="text-muted-foreground">Completed </span>
                    <strong className="text-foreground">
                      {solvedCount} / {totalQuestions}
                    </strong>{" "}
                    <span className="text-xs text-muted-foreground">
                      ({completionPct}%)
                    </span>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {unsolved.length > 0 && (
          <Card className="gap-4 py-5 shadow-none">
            <CardContent className="px-4 sm:px-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="unsolved-search"
                    className="mb-2 block text-sm font-medium"
                  >
                    Exercise
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      id="unsolved-search"
                      type="search"
                      placeholder="Search by name or quiz ID…"
                      className="h-10 rounded-xl bg-background pl-10 pr-10 font-normal"
                      value={filters.query}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          query: e.target.value,
                        }))
                      }
                    />
                    {filters.query && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, query: "" }))
                        }
                        className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row lg:w-auto">
                  <div className="min-w-0 flex-1 lg:w-64 lg:flex-none">
                    <span className="mb-2 block text-sm font-medium">
                      Course
                    </span>
                    <CourseSelector
                      className="w-full min-w-0 font-normal"
                      courses={courseOptions}
                      selectedCourseId={filters.course}
                      onCourseChange={(course) =>
                        setFilters((prev) => ({ ...prev, course }))
                      }
                    />
                  </div>
                  {availableTopics.length > 0 && (
                    <div className="sm:self-end">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="h-10 w-full gap-2 rounded-xl sm:w-auto"
                          >
                            <SlidersHorizontal
                              className="size-4"
                              aria-hidden="true"
                            />
                            Topics
                            {filters.topics.length > 0 && (
                              <span className="flex size-5 items-center justify-center rounded-md bg-secondary text-xs text-secondary-foreground">
                                {filters.topics.length}
                              </span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          align="end"
                          className="w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl p-0"
                        >
                          <Command label="Find a topic">
                            <CommandInput
                              placeholder="Find a topic…"
                              aria-label="Find a topic"
                            />
                            <CommandList className="max-h-72">
                              <CommandEmpty>No topics found.</CommandEmpty>
                              <CommandGroup heading="Filter by one or more topics">
                                {availableTopics.map((topic) => (
                                  <CommandItem
                                    key={topic}
                                    value={topic}
                                    onSelect={() => toggleTopic(topic)}
                                    className="my-1 min-h-10 cursor-pointer gap-3 rounded-lg px-3"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                                        filters.topics.includes(topic)
                                          ? "border-primary bg-primary text-primary-foreground"
                                          : "border-input"
                                      }`}
                                    >
                                      {filters.topics.includes(topic) && (
                                        <Check className="size-3" />
                                      )}
                                    </span>
                                    <span className="min-w-0 flex-1 break-words">
                                      {topic}
                                    </span>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                          <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2.5 text-xs text-muted-foreground">
                            <span>
                              {filters.topicMode === "all"
                                ? "Matches all selected topics."
                                : "Matches any selected topic."}
                            </span>
                            <div
                              role="group"
                              aria-label="Topic match mode"
                              className="inline-flex shrink-0 rounded-md border border-border bg-muted/50 p-0.5"
                            >
                              <button
                                type="button"
                                aria-pressed={filters.topicMode === "any"}
                                onClick={() =>
                                  setFilters((prev) => ({
                                    ...prev,
                                    topicMode: "any",
                                  }))
                                }
                                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                                  filters.topicMode === "any"
                                    ? "bg-background text-foreground shadow-xs"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                OR
                              </button>
                              <button
                                type="button"
                                aria-pressed={filters.topicMode === "all"}
                                onClick={() =>
                                  setFilters((prev) => ({
                                    ...prev,
                                    topicMode: "all",
                                  }))
                                }
                                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                                  filters.topicMode === "all"
                                    ? "bg-background text-foreground shadow-xs"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                AND
                              </button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}
                </div>
              </div>

              {filters.topics.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  {filters.topics.length > 1 && (
                    <div
                      role="group"
                      aria-label="Topic match mode"
                      className="inline-flex shrink-0 rounded-full border border-border bg-muted/50 p-0.5"
                    >
                      <button
                        type="button"
                        aria-pressed={filters.topicMode === "any"}
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, topicMode: "any" }))
                        }
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                          filters.topicMode === "any"
                            ? "bg-background text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Any (OR)
                      </button>
                      <button
                        type="button"
                        aria-pressed={filters.topicMode === "all"}
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, topicMode: "all" }))
                        }
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                          filters.topicMode === "all"
                            ? "bg-background text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        All (AND)
                      </button>
                    </div>
                  )}
                  {filters.topics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleTopic(topic)}
                      aria-label={`Remove topic ${topic}`}
                      title={topic}
                      className="inline-flex h-8 max-w-56 items-center gap-2 rounded-full border border-border px-3 text-xs hover:bg-muted"
                    >
                      <span className="truncate">{topic}</span>
                      <X
                        className="size-3 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, topics: [] }))
                    }
                    className="text-xs text-muted-foreground"
                  >
                    Clear topics
                  </Button>
                </div>
              )}
            </CardContent>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 pt-4 sm:px-5">
              <div
                role="status"
                className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground tabular-nums"
              >
                <span>
                  <strong className="text-foreground">
                    {filteredExercises.length}
                  </strong>{" "}
                  of {unsolved.length} unsolved{" "}
                  {unsolved.length === 1 ? "exercise" : "exercises"}
                </span>
                {filteredExercises.length > 0 && (
                  <span className="hidden text-xs sm:inline self-center">
                    Showing {startIndex + 1}–
                    {Math.min(endIndex, filteredExercises.length)}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary"
                disabled={!hasActiveFilters}
                onClick={resetFilters}
              >
                Clear filters
              </Button>
            </div>
          </Card>
        )}

        {unsolved.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h2 className="text-lg font-semibold mb-2">All caught up!</h2>
              <p className="text-muted-foreground">
                {totalQuestions > 0
                  ? `You have completed all ${totalQuestions} tracked exercises across your courses.`
                  : "No exercises found for your enrolled courses yet."}
              </p>
            </CardContent>
          </Card>
        )}

        {unsolved.length > 0 && filteredExercises.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center">
            <FileSearch className="mb-3 size-10 text-muted-foreground" />
            <h2 className="font-semibold">No matching exercises</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search term, course, or topic.
            </p>
            <Button variant="outline" className="mt-4" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        )}

        {currentExercises.length > 0 && (
          <Card className="overflow-hidden py-0 shadow-none">
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="max-lg:sr-only bg-muted/50 text-sm text-muted-foreground">
                    <tr className="border-b">
                      <th className="text-left py-2 px-4 font-medium">
                        <button
                          type="button"
                          onClick={() => handleSort("name")}
                          className="inline-flex min-h-9 items-center gap-1.5 hover:text-foreground"
                        >
                          Exercise
                          {getSortIcon("name")}
                        </button>
                      </th>
                      <th className="text-left py-2 px-4 font-medium">
                        <button
                          type="button"
                          onClick={() => handleSort("course")}
                          className="inline-flex min-h-9 items-center gap-1.5 hover:text-foreground"
                        >
                          Course
                          {getSortIcon("course")}
                        </button>
                      </th>
                      <th className="text-left py-2 px-4 font-medium">
                        Topics
                      </th>
                      <th className="text-center py-2 px-4 font-medium">
                        <button
                          type="button"
                          onClick={() => handleSort("rating")}
                          className="inline-flex min-h-9 items-center gap-1.5 hover:text-foreground"
                        >
                          Rating
                          {getSortIcon("rating")}
                        </button>
                      </th>
                      <th className="text-center py-2 px-4 font-medium">
                        <button
                          type="button"
                          onClick={() => handleSort("submissions")}
                          className="inline-flex min-h-9 items-center gap-1.5 hover:text-foreground"
                        >
                          Attempts
                          {getSortIcon("submissions")}
                        </button>
                      </th>
                      <th className="text-center py-2 px-4 font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentExercises.map((exercise) => (
                      <tr
                        key={exercise.id}
                        className="border-b last:border-0 hover:bg-muted/50 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-2 max-lg:p-4 max-lg:[&>td]:p-0"
                      >
                        <td className="py-3 px-4 max-lg:col-span-2 wrap-anywhere">
                          <a
                            href={exercise.canvasUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium hover:text-primary hover:underline"
                          >
                            {exercise.quizName}
                          </a>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <QuestionCount count={exercise.questionCount} />
                            <span>Quiz ID: {exercise.quizId}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 max-lg:col-span-2 text-sm text-muted-foreground wrap-anywhere">
                          {exercise.courseName}
                        </td>
                        <td className="py-3 px-4 max-lg:col-span-2">
                          {exercise.types.length > 0 ? (
                            topicBadges(exercise.types)
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center max-lg:text-left tabular-nums">
                          <span className="text-sm lg:hidden text-muted-foreground mr-1">
                            Rating:
                          </span>
                          {exercise.rating === 0 || exercise.rating === 1500 ? (
                            <span className="text-xs text-muted-foreground">
                              Unrated
                            </span>
                          ) : (
                            <RatingDisplay
                              rating={Math.round(exercise.rating)}
                              showIcon={true}
                            />
                          )}
                        </td>
                        <td className="py-3 px-4 text-center max-lg:text-right text-sm text-muted-foreground tabular-nums">
                          <span className="lg:hidden">Attempts: </span>
                          {exercise.submissionCount}
                        </td>
                        <td className="py-3 px-4 max-lg:col-span-2">
                          <div className="flex items-center justify-center">
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="max-lg:w-full max-lg:h-10"
                            >
                              <a
                                href={exercise.canvasUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-4 w-4 mr-1" />
                                Open on LMS
                              </a>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>

            {totalPages > 1 && (
              <nav
                aria-label="Unsolved exercises pages"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5"
              >
                <p className="text-xs tabular-nums text-muted-foreground">
                  Page{" "}
                  <span className="font-medium text-foreground">
                    {currentPage}
                  </span>{" "}
                  of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(page - 1, 1))
                    }
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    <span>Previous</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((page) => Math.min(page + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                  >
                    <span>Next</span>
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </nav>
            )}
          </Card>
        )}
      </div>
    </main>
  );
}
