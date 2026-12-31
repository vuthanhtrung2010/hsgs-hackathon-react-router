import QuestionCount from "~/components/QuestionCount";
import { Bookmark, useBookmarks } from "~/components/Bookmarks";
import Mascot from "~/components/Mascot";
import { problemKey, searchTerms } from "~/lib/quick-search";
import { HugeiconsIcon } from "@hugeicons/react";
import BookmarkIcon from "@hugeicons/core-free-icons/Bookmark02Icon";
import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router";
import {
  CircleHelp,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  BookOpen,
  Shuffle,
  Headphones,
  Globe2,
  Leaf,
  MessageCircle,
  GraduationCap,
  Languages,
  Laptop,
  Tag,
  HeartPulse,
  Plane,
  Search,
  SlidersHorizontal,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import LibraryArt, { BooksIcon, MysteryIcon } from "~/components/LibraryArt";
import { PeakDayIcon, QuizzesIcon } from "~/components/ActivityStatIcons";
import StreakFlame from "~/components/StreakFlame";
import { compareDifficulty, problemLevel } from "~/lib/problem-level";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "~/components/ui/command";
import { type Problem } from "~/lib/server-actions/problems";
import { matchesTopics, type TopicMatchMode } from "~/lib/unsolved-filters";

import CourseSelector from "~/components/CourseSelector";

import type { Route } from "./+types/problems";
import { Config } from "~/config";

const levels = [
  ["All levels", BooksIcon],
  ["Warm-up", QuizzesIcon],
  ["Practice", PeakDayIcon],
  ["Challenge", StreakFlame],
  ["Unrated", MysteryIcon],
] as const;

const badges = {
  "Warm-up": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Practice: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  Challenge: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  Unrated: "bg-muted text-muted-foreground",
};

function DifficultyBadge({ problem }: { problem: Problem }) {
  const label = problemLevel(problem.difficultyDelta);
  const strength = { "Warm-up": 1, Practice: 2, Challenge: 3, Unrated: 0 }[
    label
  ];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${badges[label]}`}
    >
      <span aria-hidden className="flex items-end gap-0.5">
        {["h-1.5", "h-2.5", "h-3.5"].map((height, i) => (
          <span
            key={height}
            className={`w-1 rounded-full bg-current ${height} ${strength > i ? "" : "opacity-25"}`}
          />
        ))}
      </span>
      {label}
    </span>
  );
}

const topicIcons: Record<string, typeof Tag> = {
  reading: BookOpen,
  listening: Headphones,
  environment: Leaf,
  language: Languages,
  technology: Laptop,
  travel: Plane,
  communication: MessageCircle,
  education: GraduationCap,
  health: HeartPulse,
  world: Globe2,
};

const PROBLEMS_PER_PAGE = 25;

type SortField = "name" | "difficulty" | "course";
type SortOrder = "asc" | "desc" | null;

export async function loader({}: Route.LoaderArgs): Promise<{
  problems: Problem[];
  courses: any[];
}> {
  try {
    const baseUrl =
      process.env.VITE_API_BASE_URL ||
      import.meta.env.VITE_API_BASE_URL ||
      "https://api.example.com";

    // Fetch both problems and courses in parallel
    const [problemsResponse, coursesResponse] = await Promise.all([
      fetch(new URL("/api/problems", baseUrl).toString()),
      fetch(new URL("/api/courses", baseUrl).toString()),
    ]);

    const problems = problemsResponse.ok
      ? ((await problemsResponse.json()) as Problem[])
      : [];
    const courses = coursesResponse.ok
      ? ((await coursesResponse.json()) as any[])
      : [{ id: "default", name: "Default Course" }];

    return { problems, courses };
  } catch (error) {
    console.error("Error loading data:", error);
    return {
      problems: [],
      courses: [{ id: "default", name: "Default Course" }],
    };
  }
}

export function meta({}: Route.MetaArgs): Route.MetaDescriptors {
  return [
    { title: `Problems - ${Config.siteDescription}` },
    {
      name: "description",
      content: `Browse programming problems and challenges on ${Config.sitename}. Filter by course, type, and difficulty.`,
    },
  ];
}

export default function Problems({ loaderData }: Route.ComponentProps) {
  const { problems, courses } = loaderData;
  const [level, setLevel] = useState<(typeof levels)[number][0]>("All levels");
  const [pick, setPick] = useState<Problem>();
  const [searchTerm, setSearchTerm] = useState("");
  const saved = useBookmarks();
  const [onlySaved, setOnlySaved] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const bookmark = (problem: Problem) => (
    <Bookmark
      problem={problem}
      saved={saved.has(problemKey(problem))}
      onError={setStorageError}
    />
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>("difficulty");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [selectedCourseId, setSelectedCourseId] = useState("all");
  const [selectedProblemTypes, setSelectedProblemTypes] = useState<string[]>(
    [],
  );
  const [topicMatchMode, setTopicMatchMode] = useState<TopicMatchMode>("any");

  // Collect all unique problem types from the data
  const availableProblemTypes = useMemo(() => {
    const typeSet = new Set<string>();
    problems.forEach((problem) => {
      problem.type.forEach((type) => typeSet.add(type));
    });
    return Array.from(typeSet).sort();
  }, [problems]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortOrder === "asc") {
        setSortOrder("desc");
      } else if (sortOrder === "desc") {
        setSortOrder("asc");
      }
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field)
      return <ArrowUpDown className="size-3.5 opacity-50" aria-hidden="true" />;
    return sortOrder === "asc" ? (
      <ArrowUp className="size-3.5 text-primary" aria-hidden="true" />
    ) : (
      <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
    );
  };

  const sortProblems = useCallback(
    (problems: Problem[]) => {
      if (!sortField || !sortOrder) return problems;

      return [...problems].sort((a, b) => {
        let aValue: number | string;
        let bValue: number | string;

        switch (sortField) {
          case "name":
            aValue = a.name;
            bValue = b.name;
            if (typeof aValue === "string" && typeof bValue === "string") {
              return sortOrder === "asc"
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
            }
            break;
          case "difficulty":
            return compareDifficulty(
              a.difficultyDelta,
              b.difficultyDelta,
              sortOrder,
            );
          case "course":
            aValue = a.course.name;
            bValue = b.course.name;
            if (typeof aValue === "string" && typeof bValue === "string") {
              return sortOrder === "asc"
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
            }
            break;
          default:
            return 0;
        }

        return 0;
      });
    },
    [sortField, sortOrder],
  );

  // Derive results during render so server-rendered pages show real data immediately.
  const matchingProblems = useMemo(() => {
    let filtered = problems;
    if (onlySaved) filtered = filtered.filter((p) => saved.has(problemKey(p)));
    // Filter by search term
    if (searchTerm) {
      const matches = searchTerms(searchTerm);
      filtered = filtered.filter((p) =>
        matches(p.name, p.course.name, ...(p.type ?? []), String(p.problemId)),
      );
    }

    // Filter by course
    if (selectedCourseId && selectedCourseId !== "all") {
      filtered = filtered.filter(
        (problem) => problem.course.courseId === selectedCourseId,
      );
    }

    // Filter by problem types
    if (selectedProblemTypes.length > 0) {
      filtered = filtered.filter((problem) =>
        matchesTopics(problem.type, selectedProblemTypes, topicMatchMode),
      );
    }

    return filtered;
  }, [
    searchTerm,
    onlySaved,
    saved,
    problems,
    selectedCourseId,
    selectedProblemTypes,
    topicMatchMode,
  ]);

  const counts = useMemo(() => {
    const totals = {
      "All levels": matchingProblems.length,
      "Warm-up": 0,
      Practice: 0,
      Challenge: 0,
      Unrated: 0,
    };
    for (const p of matchingProblems) totals[problemLevel(p.difficultyDelta)]++;
    return totals;
  }, [matchingProblems]);

  const filteredProblems = useMemo(
    () =>
      sortProblems(
        level === "All levels"
          ? matchingProblems
          : matchingProblems.filter(
              (p) => problemLevel(p.difficultyDelta) === level,
            ),
      ),
    [level, matchingProblems, sortProblems],
  );

  useEffect(() => {
    setCurrentPage(1);
    setPick(undefined);
  }, [
    level,
    onlySaved,
    searchTerm,
    selectedCourseId,
    selectedProblemTypes,
    topicMatchMode,
    sortField,
    sortOrder,
  ]);

  const handleCourseChange = (courseId: string) => {
    setSelectedCourseId(courseId);
  };

  const handleProblemTypeToggle = (type: string) => {
    setSelectedProblemTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const resetFilters = () => {
    setOnlySaved(false);
    setLevel("All levels");
    setSearchTerm("");
    setSelectedProblemTypes([]);
    setTopicMatchMode("any");
    setSelectedCourseId("all");
  };

  const totalPages = Math.ceil(filteredProblems.length / PROBLEMS_PER_PAGE);
  const page = Math.min(currentPage, Math.max(1, totalPages));
  const startIndex = (page - 1) * PROBLEMS_PER_PAGE;
  const endIndex = startIndex + PROBLEMS_PER_PAGE;
  const currentProblems = filteredProblems.slice(startIndex, endIndex);

  const typeBadges = (problem: Problem) => (
    <div className="flex flex-wrap gap-1.5">
      {problem.type.map((type) => {
        const Icon = Object.hasOwn(topicIcons, type.toLowerCase())
          ? topicIcons[type.toLowerCase()]
          : Tag;
        const active = selectedProblemTypes.includes(type);
        return (
          <button
            key={type}
            type="button"
            aria-pressed={active}
            title={type}
            onClick={() => handleProblemTypeToggle(type)}
            className={`inline-flex max-w-full items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium hover:bg-primary/15 ${active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}
          >
            <Icon aria-hidden className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{type}</span>
          </button>
        );
      })}
    </div>
  );

  const surprise = () => {
    const choices =
      filteredProblems.length > 1
        ? filteredProblems.filter((item) => item !== pick)
        : filteredProblems;
    setPick(choices[Math.floor(Math.random() * choices.length)]);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="relative overflow-hidden rounded-3xl border border-primary/15 bg-linear-to-r from-[#f2efff] to-[#dcd3ff] p-5 sm:p-7 dark:from-[#2b2249] dark:to-[#4f3b8e]">
        <LibraryArt />
        <div className="relative sm:max-w-[55%]">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#372468] sm:text-4xl dark:text-white">
            Problem library
          </h1>
          <p className="mt-2 text-sm text-[#564584] dark:text-violet-100">
            Choose a difficulty or let the fox pick a quiz.
          </p>
          <Button
            onClick={surprise}
            disabled={!filteredProblems.length}
            className="mt-5 bg-[#6741d8] font-bold text-white shadow-[0_4px_0_#4828aa] hover:bg-[#5832c5] active:translate-y-1 active:shadow-none"
          >
            <Shuffle aria-hidden />
            Surprise me
          </Button>
        </div>
      </header>
      {pick && filteredProblems.includes(pick) && (
        <div
          role="status"
          className="mt-4 flex items-center gap-3 rounded-2xl border border-primary/30 bg-card p-4"
        >
          <PeakDayIcon className="size-9 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground wrap-anywhere">
              <span>
                {pick.course.name} · {problemLevel(pick.difficultyDelta)}
              </span>
              <QuestionCount count={pick.questionCount} />
            </p>
            <a
              href={pick.course.canvasUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline wrap-anywhere"
            >
              {pick.name} <ExternalLink aria-hidden className="inline size-4" />
            </a>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss pick"
            onClick={() => setPick(undefined)}
          >
            <X />
          </Button>
        </div>
      )}
      <div className="mt-5 mb-3 flex items-center justify-between">
        <h2 className="font-bold">Difficulty</h2>
        <Popover>
          <PopoverTrigger asChild>
            <button className="inline-flex items-center gap-1.5 py-1 text-xs font-medium text-muted-foreground hover:text-primary">
              <CircleHelp className="size-4" />
              How it works
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="max-w-[calc(100vw-2rem)] space-y-2 text-sm leading-relaxed"
          >
            <h3 className="font-bold">How difficult is a quiz?</h3>
            <p>
              We compare first scores with each learner’s average on at least
              three other quizzes in the same course.
            </p>
            <p>
              A gap of 5 percentage points or more above average means{" "}
              <strong>Warm-up</strong>. The same gap below average means{" "}
              <strong>Challenge</strong>. Scores in between mean{" "}
              <strong>Practice</strong>.
            </p>
            <p className="text-xs text-muted-foreground">
              We need five learners to rate a quiz. Three neutral scores soften
              the effect of small samples.
            </p>
          </PopoverContent>
        </Popover>
      </div>
      <div
        role="group"
        aria-label="Difficulty"
        className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3"
      >
        {levels.map(([name, Icon]) => (
          <button
            key={name}
            disabled={!counts[name] && name !== "All levels" && level !== name}
            aria-pressed={level === name}
            onClick={() => setLevel(name)}
            className="flex items-center gap-2 rounded-2xl border bg-card p-2 min-[360px]:p-3 text-left first:col-span-2 disabled:opacity-50 enabled:hover:border-primary/60 aria-pressed:border-primary aria-pressed:bg-primary/5 aria-pressed:ring-1 aria-pressed:ring-primary sm:first:col-span-1 sm:flex-col sm:text-center lg:flex-row lg:gap-3 lg:p-4 lg:text-left"
          >
            <Icon className="size-6 min-[360px]:size-8 shrink-0 lg:size-10" />
            <span className="text-sm font-bold">
              {name}
              <span className="block text-xs font-normal text-muted-foreground">
                {counts[name]} {counts[name] === 1 ? "quiz" : "quizzes"}
              </span>
            </span>
          </button>
        ))}
      </div>

      {storageError && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          Allow storage in your browser to save bookmarks.
        </p>
      )}
      <section aria-label="Problem filters" className="mb-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="problem-search" className="sr-only">
              Search the library
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="problem-search"
                type="text"
                placeholder="Search by name, topic or course…"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="h-10 rounded-xl bg-card pl-10 pr-10"
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:flex lg:w-auto">
            <div className="col-span-2 min-w-0 flex-1 lg:w-64 lg:flex-none">
              <span id="course-label" className="sr-only">
                Course
              </span>
              <CourseSelector
                selectedCourseId={selectedCourseId}
                onCourseChange={handleCourseChange}
                courses={[...courses, { id: "all", name: "All Courses" }]}
                className="w-full bg-card"
              />
            </div>
            <Button
              variant="outline"
              aria-pressed={onlySaved}
              onClick={() => setOnlySaved(!onlySaved)}
              className="aria-pressed:bg-secondary aria-pressed:text-primary"
            >
              <HugeiconsIcon icon={BookmarkIcon} aria-hidden />
              Saved {saved.size || ""}
            </Button>
            <div className="sm:self-end">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full gap-2 sm:w-auto">
                    <SlidersHorizontal aria-hidden="true" />
                    Topics
                    {selectedProblemTypes.length > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-md bg-secondary text-xs text-secondary-foreground">
                        {selectedProblemTypes.length}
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
                        {availableProblemTypes.map((type) => (
                          <CommandItem
                            key={type}
                            value={type}
                            onSelect={() => handleProblemTypeToggle(type)}
                            className="my-1 min-h-10 cursor-pointer gap-3 rounded-lg px-3"
                          >
                            <span
                              aria-hidden="true"
                              className={`flex size-4 shrink-0 items-center justify-center rounded border ${selectedProblemTypes.includes(type) ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}
                            >
                              {selectedProblemTypes.includes(type) && (
                                <Check className="size-3" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1 break-words">
                              {type}
                            </span>
                            <span className="sr-only">
                              {selectedProblemTypes.includes(type)
                                ? "selected"
                                : "not selected"}
                            </span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                  <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2.5 text-xs text-muted-foreground">
                    <span>
                      {topicMatchMode === "all"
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
                        aria-pressed={topicMatchMode === "any"}
                        onClick={() => setTopicMatchMode("any")}
                        className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                          topicMatchMode === "any"
                            ? "bg-background text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        OR
                      </button>
                      <button
                        type="button"
                        aria-pressed={topicMatchMode === "all"}
                        onClick={() => setTopicMatchMode("all")}
                        className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                          topicMatchMode === "all"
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
          </div>
        </div>
        {selectedProblemTypes.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <div
              role="group"
              aria-label="Topic match mode"
              className="inline-flex shrink-0 rounded-full border border-border bg-muted/50 p-0.5"
            >
              <button
                type="button"
                aria-pressed={topicMatchMode === "any"}
                onClick={() => setTopicMatchMode("any")}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                  topicMatchMode === "any"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Any (OR)
              </button>
              <button
                type="button"
                aria-pressed={topicMatchMode === "all"}
                onClick={() => setTopicMatchMode("all")}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                  topicMatchMode === "all"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All (AND)
              </button>
            </div>
            {selectedProblemTypes.map((type) => (
              <button
                key={type}
                onClick={() => handleProblemTypeToggle(type)}
                aria-label={`Remove topic ${type}`}
                title={type}
                className="inline-flex h-8 max-w-56 items-center gap-2 rounded-full border border-border px-3 text-xs hover:bg-muted"
              >
                <span className="truncate">{type}</span>
                <X
                  className="size-3 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedProblemTypes([])}
              className="text-xs text-muted-foreground"
            >
              Clear topics
            </Button>
          </div>
        )}
      </section>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          <span className="font-medium tabular-nums text-foreground">
            {filteredProblems.length.toLocaleString()}
          </span>{" "}
          {filteredProblems.length === 1 ? "problem" : "problems"}
          {filteredProblems.length > 0 && (
            <span className="ml-2 hidden text-xs sm:inline">
              Showing {startIndex + 1}–
              {Math.min(endIndex, filteredProblems.length)}
            </span>
          )}
        </p>
        <div className="flex items-center gap-3">
          {(onlySaved ||
            selectedCourseId !== "all" ||
            level !== "All levels" ||
            searchTerm ||
            selectedProblemTypes.length > 0) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="text-xs text-muted-foreground"
            >
              Reset filters
            </Button>
          )}
          <div className="sm:hidden">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown aria-hidden="true" />
                  Sort
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-1.5">
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  Sort problems by
                </p>
                {(["name", "difficulty", "course"] as SortField[]).map(
                  (field) => (
                    <Button
                      key={field}
                      variant="ghost"
                      onClick={() => handleSort(field)}
                      className="w-full justify-between capitalize"
                    >
                      {field}
                      {getSortIcon(field)}
                    </Button>
                  ),
                )}
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {currentProblems.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <Mascot place={2} className="relative mb-4 w-20" />
            <h2 className="text-base font-semibold">
              {onlySaved
                ? "No saved problems here"
                : level !== "All levels" ||
                    searchTerm ||
                    selectedProblemTypes.length > 0
                  ? "No matching problems"
                  : "No problems in this course yet"}
            </h2>
            <p className="mt-2 max-w-sm break-words text-sm leading-relaxed text-muted-foreground">
              {onlySaved
                ? "Use the bookmark beside a problem to save it on this device, or adjust your filters."
                : searchTerm
                  ? `Try another search instead of “${searchTerm}”, or adjust your filters.`
                  : "Try a different course or topic to discover more exercises."}
            </p>
            <Button variant="outline" className="mt-5" onClick={resetFilters}>
              Reset filters
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full table-fixed text-sm">
                <caption className="sr-only">
                  Problems matching the selected course, topics, and search.
                </caption>
                <thead>
                  <tr className="border-b border-border bg-muted/60">
                    {(
                      [
                        {
                          field: "name",
                          label: "Problem",
                          className: "w-[35%]",
                        },
                        {
                          field: "difficulty",
                          label: "Difficulty",
                          className: "w-[19%]",
                        },
                        { field: null, label: "Topics", className: "w-[23%]" },
                        {
                          field: "course",
                          label: "Course",
                          className: "w-[23%]",
                        },
                      ] as const
                    ).map(({ field, label, className }) => (
                      <th
                        key={label}
                        scope="col"
                        aria-sort={
                          field && sortField === field
                            ? sortOrder === "asc"
                              ? "ascending"
                              : "descending"
                            : undefined
                        }
                        className={`px-5 py-1 text-left text-xs font-medium text-muted-foreground ${className}`}
                      >
                        {field ? (
                          <button
                            type="button"
                            onClick={() => handleSort(field)}
                            className="flex min-h-11 w-full items-center gap-2 text-left hover:text-foreground"
                          >
                            {label}
                            {getSortIcon(field)}
                          </button>
                        ) : (
                          label
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {currentProblems.map((problem) => (
                    <tr
                      key={problemKey(problem)}
                      className="group transition-colors hover:bg-secondary/40"
                    >
                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          {bookmark(problem)}
                          <div className="flex min-w-0 flex-col items-start gap-1">
                            <Link
                              to={problem.course.canvasUrl}
                              className="inline-flex items-center gap-2 break-words font-semibold leading-relaxed text-foreground hover:text-primary hover:underline [overflow-wrap:anywhere]"
                            >
                              {problem.name}
                              <ExternalLink
                                className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary"
                                aria-hidden="true"
                              />
                            </Link>
                            <QuestionCount count={problem.questionCount} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 align-middle tabular-nums">
                        <div className="flex items-center">
                          <DifficultyBadge problem={problem} />
                        </div>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        {typeBadges(problem)}
                      </td>
                      <td className="break-words px-5 py-4 align-middle text-xs leading-relaxed text-muted-foreground">
                        {problem.course.name}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul
              className="divide-y divide-border sm:hidden"
              aria-label="Problems"
            >
              {currentProblems.map((problem) => (
                <li key={problemKey(problem)} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    {bookmark(problem)}
                    <Link
                      to={problem.course.canvasUrl}
                      className="inline-flex min-h-8 min-w-0 flex-1 items-start break-words text-sm font-medium leading-relaxed hover:text-primary [overflow-wrap:anywhere]"
                    >
                      {problem.name}
                    </Link>
                    <span className="shrink-0 pt-0.5 text-xs tabular-nums">
                      <DifficultyBadge problem={problem} />
                    </span>
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-relaxed text-muted-foreground">
                    <QuestionCount count={problem.questionCount} />
                    <span className="wrap-anywhere">{problem.course.name}</span>
                  </p>
                  {problem.type.length > 0 && (
                    <div className="mt-3">{typeBadges(problem)}</div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
        {totalPages > 1 && (
          <nav
            aria-label="Problem pages"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5"
          >
            <p className="text-xs tabular-nums text-muted-foreground">
              Page <span className="font-medium text-foreground">{page}</span>{" "}
              of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(page - 1, 1))}
                disabled={page === 1}
                aria-label="Previous page"
              >
                <ChevronLeft aria-hidden="true" />
                <span>Previous</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((page) => Math.min(page + 1, totalPages))
                }
                disabled={page === totalPages}
                aria-label="Next page"
              >
                <span>Next</span>
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </nav>
        )}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs leading-relaxed text-muted-foreground">
        <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        Problems open in your course’s learning platform.
      </p>
    </div>
  );
}
