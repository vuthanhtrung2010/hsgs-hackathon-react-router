import TopicMastery, { type CourseProgress } from "~/components/TopicMastery";
import { rememberProfile } from "~/lib/quick-search";
import { useEffect, useMemo, useState } from "react";
import { Link, useLoaderData, useSearchParams } from "react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "~/components/ui/button";
import type { IUserData } from "~/lib/server-actions/users";
import LearningJourney, {
  type PracticeSubmission,
} from "~/components/LearningJourney";
import { getRatingClass, getRatingTitle } from "~/lib/rating";
import { useProfileTheme } from "~/components/ProfileThemes";
import PracticeOverview from "~/components/PracticeOverview";
import RatingChart from "~/components/RatingChart";
import DailyActivityChart from "~/components/DailyActivityChart";
import CopyProfile from "~/components/CopyProfile";
import { ProfilePin } from "~/components/ProfilePin";
import MonthlyRecap from "~/components/MonthlyRecap";
import RatingDisplay from "~/components/RatingDisplay";
import ClusterRadarChart from "~/components/ClusterRadarChart";
import RecommendationsPanel from "~/components/RecommendationsPanel";
import CourseSelector from "~/components/CourseSelector";
import NotFound from "~/components/NotFound";
import UserProfileTabs from "~/components/UserProfileTabs";
import type { Route } from "./+types/user.$userId";
import { Config } from "~/config";

interface UserProfileLoaderData extends IUserData {
  topicProgress: CourseProgress[];
  submissions: PracticeSubmission[] | null;
}

export async function loader({ params }: Route.LoaderArgs) {
  try {
    const { userId } = params;

    const baseUrl =
      process.env.VITE_API_BASE_URL ||
      import.meta.env.VITE_API_BASE_URL ||
      "https://api.example.com";

    const detailsUrl = new URL(`/api/users/details/${userId}`, baseUrl);
    const submissionsUrl = new URL(
      `/api/users/details/${userId}/submissions`,
      baseUrl,
    );

    const [response, submissionsResponse] = await Promise.all([
      fetch(detailsUrl.toString(), {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }),
      fetch(submissionsUrl.toString(), {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }).catch(() => null),
    ]);

    if (!response.ok) {
      throw new Response("Not Found", { status: 404 });
    }

    const data = (await response.json()) as IUserData;

    let topicProgress: CourseProgress[] = [];
    let submissions: PracticeSubmission[] | null = null;
    if (submissionsResponse && submissionsResponse.ok) {
      try {
        const subData = await submissionsResponse.json();
        if (Array.isArray(subData?.topicProgress))
          topicProgress = subData.topicProgress;
        if (Array.isArray(subData?.submissions)) {
          submissions = subData.submissions.map((s: PracticeSubmission) => ({
            id: s.id,
            quizName: s.quizName,
            score: s.score,
            maxScore: s.maxScore,
            topics: s.topics,
            submissionUrl: s.submissionUrl,
            submittedAt: s.submittedAt,
            courseId: s.courseId,
          }));
        }
      } catch {
        submissions = null;
      }
    }

    return { ...data, submissions, topicProgress } as UserProfileLoaderData;
  } catch (error) {
    console.error("Error fetching user data:", error);
    throw new Response("Not Found", { status: 404 });
  }
}

export function meta({ matches }: Route.MetaArgs) {
  try {
    // Find the user data from the current route's loader
    const currentMatch = matches.find(
      (match) => match?.id === "routes/user.$userId",
    );
    const userData = currentMatch?.data as IUserData | undefined;

    if (!userData) {
      return [
        { title: `No such user - ${Config.siteDescription}` },
        { name: "description", content: "User not found" },
      ];
    }

    return [
      { title: `User ${userData.name} - ${Config.siteDescription}` },
      {
        name: "description",
        content: `Profile of user ${userData.name}. Rating: ${userData.rating}`,
      },
    ];
  } catch {
    return [
      { title: `No such user - ${Config.siteDescription}` },
      { name: "description", content: "User not found" },
    ];
  }
}

interface UserPageProps {
  userRank?: number;
}

function isSafeLeaderboardPath(path: string | null): path is string {
  return Boolean(path && path.startsWith("/ranking/") && !path.startsWith("//"));
}

export default function UserPage({ userRank }: UserPageProps) {
  const userData = useLoaderData<UserProfileLoaderData>();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCourseId = searchParams.get("courseId") || "";
  const rawFrom = searchParams.get("from");
  const fromParam = isSafeLeaderboardPath(rawFrom) ? rawFrom : null;
  const [savedLeaderboard, setSavedLeaderboard] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (fromParam) {
        sessionStorage.setItem("lastLeaderboardPath", fromParam);
        setSavedLeaderboard(fromParam);
      } else {
        const stored = sessionStorage.getItem("lastLeaderboardPath");
        if (isSafeLeaderboardPath(stored)) {
          setSavedLeaderboard(stored);
        }
      }
    } catch {}
  }, [fromParam]);

  const leaderboardHref = fromParam || savedLeaderboard;

  const handleCourseChange = (courseId: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("courseId", courseId);
        return next;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    if (userData.id && userData.name)
      rememberProfile(String(userData.id), userData.name);
  }, [userData.id, userData.name]);

  // Get current course data
  const currentCourse =
    userData?.courses?.find(
      (course) => String(course.courseId) === selectedCourseId,
    ) || userData?.courses?.[0];

  const courseSubmissions = useMemo(() => {
    const all = userData?.submissions ?? [];
    if (!currentCourse) return all;
    return all.filter(
      (s) => String(s.courseId) === String(currentCourse.courseId),
    );
  }, [userData?.submissions, currentCourse]);

  const profile = useProfileTheme(
    courseSubmissions,
    `${userData.id}/${currentCourse?.courseId}`,
  );

  if (!userData) {
    return <NotFound />;
  }

  const progress = userData.topicProgress.find(
    (p) => String(p.courseId) === String(currentCourse?.courseId),
  );
  const nextQuiz = currentCourse?.recommendations
    ?.filter((quiz) => quiz.canvasUrl && quiz.canvasUrl !== "#")
    .sort(
      (a, b) =>
        Math.abs(a.rating - userData.rating) -
        Math.abs(b.rating - userData.rating),
    )[0];

  return (
    <main
      style={profile.style}
      className="[--primary:var(--profile-accent)] dark:[--primary:var(--profile-light)] max-w-6xl mx-auto space-y-5 px-4 py-6 sm:py-8"
    >
      {leaderboardHref && (
        <div>
          <Button asChild variant="outline" size="sm" className="gap-1.5 bg-card">
            <Link to={leaderboardHref}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to leaderboard
            </Link>
          </Button>
        </div>
      )}
      <header className="flex flex-wrap items-center gap-4 sm:gap-5">
        <div className="flex items-center gap-4 min-w-0 flex-1 basis-60">
          {userData.avatarURL ? (
            <img
              src={userData.avatarURL}
              alt=""
              className="size-16 sm:size-20 rounded-full object-cover ring-4 ring-primary/10"
            />
          ) : (
            <div
              aria-hidden
              className="grid size-16 sm:size-20 shrink-0 place-items-center rounded-full bg-primary/15 text-primary text-3xl font-extrabold"
            >
              {userData.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="min-w-0 text-2xl sm:text-3xl font-extrabold tracking-tight wrap-anywhere">
                {userData.name}
              </h1>
              <CopyProfile key={userData.id} id={String(userData.id)} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span
                className={`font-semibold ${getRatingClass(userData.rating)}`}
              >
                {getRatingTitle(userData.rating)}
              </span>
              {userData.rating !== 0 && userData.rating !== 1500 && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  Avg. rating <RatingDisplay animate rating={userData.rating} />
                </span>
              )}
              {userRank && <span>Rank #{userRank}</span>}
              {currentCourse && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Viewing in: {currentCourse.courseName}</span>
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ProfilePin userId={String(userData.id)} />
          {currentCourse && userData.submissions && (
            <MonthlyRecap
              key={currentCourse.courseId}
              submissions={courseSubmissions}
              name={userData.name}
              course={currentCourse.courseName}
            />
          )}
        </div>
        {currentCourse &&
          (userData.courses?.length === 1 ? (
            <span className="text-sm font-semibold text-muted-foreground wrap-anywhere">
              {currentCourse.courseName}
            </span>
          ) : (
            <CourseSelector
              selectedCourseId={String(currentCourse.courseId)}
              onCourseChange={handleCourseChange}
              className="w-full sm:w-64 bg-card"
              courses={userData.courses?.map((course) => ({
                id: String(course.courseId),
                name: course.courseName,
              }))}
            />
          ))}
      </header>
      <UserProfileTabs userId={userData.id} activeTab="profile" />
      {userData.submissions ? (
        <PracticeOverview
          profile={profile}
          submissions={courseSubmissions}
          userId={userData.id}
          quizUrl={nextQuiz?.canvasUrl}
        />
      ) : (
        <p
          role="status"
          className="rounded-2xl border bg-card p-5 text-muted-foreground"
        >
          Practice activity is temporarily unavailable.
        </p>
      )}
      {currentCourse ? (
        <>
          {userData.submissions && (
            <>
              {progress && progress.total > 0 && (
                <TopicMastery
                  key={progress.courseId}
                  userId={userData.id}
                  progress={progress}
                />
              )}
              <LearningJourney
                key={currentCourse.courseId}
                submissions={courseSubmissions}
                userId={userData.id}
              />
              <DailyActivityChart submissions={courseSubmissions} />
            </>
          )}
          <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-5">
            <ClusterRadarChart
              clusters={currentCourse.clusters}
              userName={userData.name}
            />
            <RecommendationsPanel
              recommendations={currentCourse.recommendations}
              userRating={userData.rating}
              courseId={currentCourse.courseId}
              courseName={currentCourse.courseName}
            />
          </div>
          <section className="bg-card border rounded-2xl p-4 sm:p-6 min-w-0">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
              <h2 className="text-xl font-bold">Rating history</h2>
              <div className="flex gap-4 text-sm text-muted-foreground">
                {[
                  { label: "Lowest", value: currentCourse.minRating },
                  { label: "Highest", value: currentCourse.maxRating },
                ].map(({ label, value }) => (
                  <span key={label} className="flex gap-2 items-center">
                    {label}
                    {value && value !== 1500 ? (
                      <RatingDisplay rating={value} />
                    ) : (
                      "—"
                    )}
                  </span>
                ))}
              </div>
            </div>
            {currentCourse.ratingChanges?.length ? (
              <RatingChart
                key={currentCourse.courseId}
                ratingChanges={currentCourse.ratingChanges}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                No rating history available for this course yet.
              </p>
            )}
          </section>
        </>
      ) : (
        <p className="text-muted-foreground">
          No course activity yet.{" "}
          <Link
            className="text-primary underline"
            to={`/user/${userData.id}/submissions`}
          >
            View submissions
          </Link>
        </p>
      )}
    </main>
  );
}
