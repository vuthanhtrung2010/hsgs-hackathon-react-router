import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  HighestStreakIcon,
  PeakDayIcon,
  ActiveDaysIcon,
} from "~/components/ActivityStatIcons";
import StreakFlame from "~/components/StreakFlame";
import StudyScene from "~/components/StudyScene";
import "~/styles/home.css";
import { Config } from "~/config";

export function meta() {
  const title = "HSGS | Practice quizzes and class leaderboards";
  const description =
    "Find practice quizzes by topic and difficulty, follow rating changes and see class standings on HSGS. Try three sample questions without signing in.";
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: Config.siteURL + "/" },
    { tagName: "link", rel: "icon", href: "/favicon.ico" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: Config.siteURL + "/" },
    { property: "og:image", content: Config.siteURL + "/hsgs-quiz.png" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

const benefits = [
  {
    Icon: PeakDayIcon,
    title: "Find the right challenge",
    copy: "Filter problems by course, topic and difficulty.",
  },
  {
    Icon: StreakFlame,
    title: "Keep a streak going",
    copy: "Complete a quiz each day to keep the flame lit.",
  },
  {
    Icon: HighestStreakIcon,
    title: "Climb the leaderboard",
    copy: "Compare ratings and explore classmates’ quiz histories.",
  },
];

const questions = [
  {
    topic: "Algebra",
    prompt: "If 2x + 8 = 20, what is x?",
    answers: ["4", "6", "8", "10"],
    correct: 1,
    reason:
      "Subtract 8 from both sides to get 2x = 12. Divide by 2 to get x = 6.",
  },
  {
    topic: "Vocabulary",
    prompt: "Which word means “eager to learn”?",
    answers: ["Curious", "Careful", "Certain", "Calm"],
    correct: 0,
    reason: "A curious person wants to discover how things work.",
  },
  {
    topic: "Patterns",
    prompt: "What comes next in the pattern 3, 7, 15, 31, …?",
    answers: ["47", "61", "62", "63"],
    correct: 3,
    reason:
      "Each step doubles the previous number and adds 1. That gives 31 × 2 + 1 = 63.",
  },
];

function QuickQuiz() {
  const panel = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const question = questions[index];
  const answered = choice !== null;

  return (
    <section
      id="quick-quiz"
      aria-labelledby="quiz-heading"
      className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-7 px-5 py-14 sm:px-6 lg:grid-cols-[4fr_6fr] lg:gap-20 lg:py-24"
    >
      <div>
        <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
          Quick quiz
        </p>
        <h2
          id="quiz-heading"
          className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl"
        >
          Can you get all three?
        </h2>
        <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
          Try a little algebra, vocabulary and pattern spotting. Get an
          explanation after every answer.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          This warm-up won’t change any ratings.
        </p>
      </div>
      <div
        ref={panel}
        tabIndex={-1}
        role="group"
        aria-label={question?.prompt ?? "Quiz results"}
        className="scroll-mt-24 rounded-3xl border border-b-4 bg-card p-5 sm:p-8 focus-visible:outline-primary"
      >
        {question ? (
          <>
            <div className="flex items-center justify-between text-sm font-bold text-primary">
              <span>{question.topic}</span>
              <span className="text-muted-foreground">
                {index + 1} / {questions.length}
              </span>
            </div>
            <div className="mt-3 flex gap-1.5" aria-hidden>
              {questions.map((item, i) => (
                <div
                  key={item.topic}
                  className={`h-2 flex-1 rounded-full ${i <= index ? "bg-primary" : "bg-muted"}`}
                />
              ))}
            </div>
            <fieldset className="mt-6 min-w-0">
              <legend
                aria-live="polite"
                className="mb-5 text-xl font-bold tracking-tight sm:text-2xl"
              >
                {question.prompt}
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {question.answers.map((answer, i) => {
                  const correct = answered && question.correct === i;
                  const wrong = choice === i && !correct;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setChoice(i);
                        if (i === question.correct) setScore(score + 1);
                      }}
                      className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-b-4 px-2 text-base font-bold transition-colors focus-visible:outline-primary ${correct ? "border-green-500 bg-green-500/10 text-green-800 dark:text-green-300" : wrong ? "border-red-400 bg-red-400/10 text-red-700 dark:text-red-300" : answered ? "text-muted-foreground" : "hover:border-primary hover:bg-primary/5 active:translate-y-0.5"}`}
                    >
                      {answer}
                      {correct && (
                        <Check aria-label="Correct answer" className="size-5" />
                      )}
                      {wrong && (
                        <X aria-label="Incorrect answer" className="size-5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div role="status">
              {answered && (
                <p className="mt-5 text-sm leading-relaxed">
                  <strong>
                    {choice === question.correct
                      ? "That’s right!"
                      : `The answer is ${question.answers[question.correct]}.`}
                  </strong>{" "}
                  {question.reason}
                </p>
              )}
            </div>
            {answered && (
              <Button
                className="mt-4 w-full"
                onClick={() => {
                  setIndex(index + 1);
                  setChoice(null);
                  panel.current?.focus();
                }}
              >
                {index + 1 === questions.length
                  ? "See results"
                  : "Next question"}
                <ArrowRight aria-hidden />
              </Button>
            )}
          </>
        ) : (
          <div className="py-4 text-center">
            <HighestStreakIcon className="mx-auto size-20" />
            <h3 role="status" className="mt-2 text-3xl font-extrabold">
              {score} out of {questions.length} correct
            </h3>
            <p className="my-4 text-muted-foreground">
              {score === questions.length
                ? "Perfect round! Ready for a bigger challenge?"
                : "Try another round or explore the problem library."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIndex(0);
                  setChoice(null);
                  panel.current?.focus();
                  setScore(0);
                }}
              >
                <RotateCcw aria-hidden />
                Try again
              </Button>
              <Button asChild>
                <Link to="/problems">
                  Browse problems
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section
        aria-labelledby="home-heading"
        className="home-hero overflow-hidden"
      >
        <div className="mx-auto grid max-w-6xl items-center px-5 pt-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:py-16 xl:py-20">
          <div className="relative z-10 text-center lg:text-left">
            <h1
              id="home-heading"
              className="text-[clamp(2.1rem,10.8vw,4.6rem)] font-extrabold leading-[1.08] tracking-[-0.055em] lg:text-[clamp(3.6rem,5.6vw,4.6rem)]"
            >
              Small quizzes.
              <br />
              <span className="relative inline-block text-primary">
                Big progress.
                <svg
                  aria-hidden
                  viewBox="0 0 240 16"
                  className="absolute top-[96%] right-0 w-[73%]"
                  fill="none"
                >
                  <path
                    d="M4 12Q104 -4 236 9Q164 2 58 12"
                    stroke="#ffbc0a"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mx-auto mt-8 max-w-[29rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0 lg:pr-7 xl:pr-0">
              Find a quiz on HSGS and complete it on Canvas. Track your streak,
              see your rating change and climb the class leaderboard.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 sm:gap-4 lg:justify-start">
              <Button
                asChild
                size="lg"
                className="home-action group h-12 bg-[#6741d8] px-4 text-white shadow-[0_4px_0_#4626a2] hover:bg-[#5932cd] sm:h-13 sm:text-base"
              >
                <a href="#quick-quiz">
                  Try a quick quiz{" "}
                  <ArrowRight
                    aria-hidden
                    className="motion-safe:transition-transform group-hover:translate-x-1"
                  />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="home-action h-12 bg-card px-4 shadow-[0_4px_0_var(--border)] sm:h-13 sm:px-6 sm:text-base"
              >
                <Link to="/problems">Browse problems</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              Three sample questions. No sign-in needed.
            </p>
          </div>
          <div className="mx-auto mt-6 w-full max-w-md sm:mt-3 lg:mt-0 lg:max-w-none lg:scale-105">
            <StudyScene />
          </div>
        </div>
      </section>
      <section aria-label="Practice on HSGS" className="border-y bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-6 md:grid-cols-3 md:py-10 lg:gap-10">
          {benefits.map(({ Icon, title, copy }) => (
            <div key={title} className="flex gap-4 md:flex-col lg:flex-row">
              <Icon className="size-12 shrink-0 lg:size-14" />
              <div>
                <h2 className="font-extrabold tracking-tight lg:text-lg">
                  {title}
                </h2>
                <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
                  {copy}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <QuickQuiz />
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-6 lg:pb-20">
        <div className="flex flex-wrap items-center gap-6 rounded-3xl bg-secondary p-6 sm:p-10">
          <ActiveDaysIcon className="size-16" />
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Teaching a class?
            </h2>
            <p className="mt-2 max-w-xl text-pretty text-sm leading-relaxed text-secondary-foreground sm:text-base">
              Generate math exercises, share announcements and follow class
              progress from the teacher dashboard.
            </p>
          </div>
          <Button asChild size="lg" className="group">
            <Link to="/login">
              Teacher login{" "}
              <ArrowRight
                aria-hidden
                className="motion-safe:transition-transform group-hover:translate-x-1"
              />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
