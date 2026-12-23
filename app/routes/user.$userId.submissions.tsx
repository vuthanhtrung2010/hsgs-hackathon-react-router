import { useMemo, useState } from "react";
import { data, Link } from "react-router";
import { Input } from "~/components/ui/input";
import { Checkbox } from "~/components/ui/checkbox";
import CourseSelector from "~/components/CourseSelector";
import { defaultFilters, filterSubmissions } from "~/lib/submission-filters";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { ExternalLink, FileQuestion, Calendar, ArrowLeft } from "lucide-react";

import RatingDisplay from "../components/RatingDisplay";
import type { Route } from "./+types/user.$userId.submissions";

interface Submission {
  id: number;
  submissionId: string;
  quizId: string;
  quizName: string;
  courseId: string;
  courseName: string;
  score: number;
  maxScore: number;
  rating: number;
  submittedAt: string;
  submissionUrl: string;
}

export async function loader({ params }: Route.LoaderArgs) {
  const { userId } = params;

  const url = new URL(
    `/api/users/details/${userId}/submissions`,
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
    throw data("Failed to fetch submissions", { status: response.status });
  }

  const responseData = await response.json();

  if (responseData.error) {
    throw data(responseData.error, { status: 500 });
  }

  return {
    submissions: (responseData.submissions ?? []) as Submission[],
    userId,
  };
}

export default function UserSubmissions({ loaderData }: Route.ComponentProps) {
  return <SubmissionHistory key={loaderData.userId} {...loaderData} />;
}

function SubmissionHistory({
  submissions,
  userId,
}: Route.ComponentProps["loaderData"]) {
  const [filters, setFilters] = useState(defaultFilters);
  const courses = useMemo(() => {
    const names = new Map(submissions.map((s) => [s.courseId, s.courseName]));
    return [
      { id: "all", name: "All courses" },
      ...Array.from(names, ([id, name]) => ({ id, name })).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    ];
  }, [submissions]);

  const results = useMemo(
    () => filterSubmissions(submissions, filters),
    [submissions, filters],
  );
  const invalidRange = Boolean(
    filters.range &&
      filters.start &&
      filters.end &&
      filters.start > filters.end,
  );
  const graded = results.filter((s) => s.maxScore > 0);
  const averageScore = graded.length
    ? Math.round(
        (graded.reduce((sum, s) => sum + s.score / s.maxScore, 0) * 100) /
          graded.length,
      ) + "%"
    : "—";
  const averageRating = results.length
    ? Math.round(results.reduce((sum, s) => sum + s.rating, 0) / results.length)
    : "—";

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="max-w-7xl mx-auto py-8 px-4">
      <div className="space-y-6">
        <div>
          <Link
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            to={`/user/${userId}`}
          >
            <ArrowLeft className="size-4" /> Back to profile
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Submissions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quiz history for user {userId}
          </p>
        </div>

        {submissions.length > 0 && (
          <Card className="gap-4 py-5 shadow-none">
            <CardContent className="grid gap-4 px-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-[1fr_1fr_22rem]">
              <label className="grid gap-2 text-sm font-medium">
                Quiz
                <Input
                  type="search"
                  placeholder="Search by name or ID"
                  className="h-10 rounded-xl bg-background font-normal"
                  value={filters.query}
                  onChange={(e) =>
                    setFilters({ ...filters, query: e.target.value })
                  }
                />
              </label>
              <div className="grid min-w-0 gap-2 text-sm font-medium">
                Course
                <CourseSelector
                  className="w-full min-w-0 font-normal"
                  courses={courses}
                  selectedCourseId={filters.course}
                  onCourseChange={(course) =>
                    setFilters({ ...filters, course })
                  }
                />
              </div>
              <div className="min-w-0 space-y-2 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center justify-between text-sm font-medium">
                  <label htmlFor="submitted">
                    {filters.range ? "From" : "Submitted on"}
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 font-normal">
                    <Checkbox
                      checked={filters.range}
                      onCheckedChange={(checked) =>
                        setFilters({
                          ...filters,
                          range: checked === true,
                          end: "",
                        })
                      }
                    />
                    Date range
                  </label>
                </div>
                <div className="flex items-center gap-2 max-[390px]:flex-col max-[390px]:items-start">
                  <Input
                    id="submitted"
                    type="date"
                    className="h-10 rounded-xl bg-background px-2 text-sm"
                    value={filters.start}
                    onChange={(e) =>
                      setFilters({ ...filters, start: e.target.value })
                    }
                  />
                  {filters.range && (
                    <>
                      <label
                        htmlFor="through"
                        className="text-sm text-muted-foreground"
                      >
                        to
                      </label>
                      <Input
                        id="through"
                        type="date"
                        className="h-10 rounded-xl bg-background px-2 text-sm"
                        value={filters.end}
                        aria-invalid={invalidRange}
                        min={filters.start || undefined}
                        onChange={(e) =>
                          setFilters({ ...filters, end: e.target.value })
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            </CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 pt-4 sm:px-5">
              <div
                role="status"
                className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground tabular-nums"
              >
                {invalidRange ? (
                  <span className="text-destructive">
                    Choose an end date on or after the start date.
                  </span>
                ) : (
                  <>
                    <span>
                      <strong className="text-foreground">
                        {results.length}
                      </strong>{" "}
                      of {submissions.length} submissions
                    </span>
                    <span>
                      Average score{" "}
                      <strong className="text-foreground">
                        {averageScore}
                      </strong>
                    </span>
                    <span>
                      Average rating{" "}
                      <strong className="text-foreground">
                        {averageRating}
                      </strong>
                    </span>
                  </>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary"
                disabled={
                  !filters.query &&
                  filters.course === "all" &&
                  !filters.range &&
                  !filters.start
                }
                onClick={() => setFilters(defaultFilters)}
              >
                Clear filters
              </Button>
            </div>
          </Card>
        )}

        {!results.length && submissions.length > 0 && !invalidRange && (
          <div className="py-12 text-center">
            <h2 className="font-semibold">No matching submissions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different quiz, course, or date.
            </p>
          </div>
        )}

        {/* Empty State */}
        {submissions.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No submissions found
              </h3>
              <p className="text-muted-foreground">
                This user hasn't submitted any quizzes yet.
              </p>
            </CardContent>
          </Card>
        )}

        {results.length > 0 && (
          <Card className="overflow-hidden py-0 shadow-none">
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="max-lg:sr-only bg-muted/50 text-sm text-muted-foreground">
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">
                        Quiz Name
                      </th>
                      <th className="text-center py-3 px-4 font-medium">
                        Course
                      </th>
                      <th className="text-center py-3 px-4 font-medium">
                        Score
                      </th>
                      <th className="text-center py-3 px-4 font-medium">
                        Problem Rating
                      </th>
                      <th className="text-center py-3 px-4 font-medium">
                        Submitted
                      </th>
                      <th className="text-center py-3 px-4 font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((submission) => (
                      <tr
                        key={submission.id}
                        className="border-b last:border-0 hover:bg-muted/50 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-2 max-lg:p-4 max-lg:[&>td]:p-0"
                      >
                        <td className="py-3 px-4 max-lg:col-span-2 wrap-anywhere">
                          <div className="font-medium">
                            {submission.quizName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Quiz ID: {submission.quizId}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center max-lg:col-span-2 max-lg:text-left wrap-anywhere">
                          <div className="text-sm">{submission.courseName}</div>
                        </td>
                        <td className="py-3 px-4 text-center max-lg:text-left">
                          <div className="flex items-center lg:justify-center gap-1">
                            <span className="text-sm lg:hidden">Score</span>
                            <span className="font-semibold">
                              {submission.score}
                            </span>
                            <span className="text-muted-foreground">/</span>
                            <span className="text-muted-foreground">
                              {submission.maxScore}
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {submission.maxScore > 0
                              ? Math.round(
                                  (100 * submission.score) /
                                    submission.maxScore,
                                ) + "%"
                              : "—"}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center max-lg:text-right">
                          <span className="text-sm lg:hidden">Rating </span>
                          <RatingDisplay
                            rating={Math.round(submission.rating)}
                            showIcon={true}
                          />
                        </td>
                        <td className="py-3 px-4 text-center max-lg:col-span-2 max-lg:row-start-3 max-lg:text-muted-foreground">
                          <div className="flex items-center lg:justify-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span suppressHydrationWarning className="text-sm">
                              {formatDate(submission.submittedAt)}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 max-lg:col-span-2">
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="max-lg:w-full max-lg:h-10"
                            >
                              <a
                                href={submission.submissionUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-4 w-4 mr-1" />
                                View on LMS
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
          </Card>
        )}
      </div>
    </main>
  );
}
