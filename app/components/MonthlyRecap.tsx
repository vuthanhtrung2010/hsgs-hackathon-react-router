import RecapScene, { scenes } from "./RecapScene";
import { useMemo, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { Download, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  ActiveDaysIcon,
  HighestStreakIcon,
  QuizzesIcon,
} from "./ActivityStatIcons";
import StreakFlame from "./StreakFlame";
import type { ActivitySubmission } from "~/lib/daily-activity";
import { groupByMonth, monthlyRecap } from "~/lib/monthly-recap";

interface Props {
  submissions: ActivitySubmission[];
  name: string;
  course: string;
}

export default function MonthlyRecap(props: Props) {
  if (!props.submissions.length) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="border-primary/20 bg-primary/5 font-semibold text-primary"
        >
          <Sparkles aria-hidden /> Monthly recap
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[95dvh] overflow-y-auto rounded-2xl p-4 sm:p-5">
        <DialogTitle>Monthly recap</DialogTitle>
        <DialogDescription className="sr-only">
          Review and download a month of practice in {props.course}.
        </DialogDescription>
        <RecapCard {...props} />
      </DialogContent>
    </Dialog>
  );
}

async function saveCard(svg: SVGSVGElement, month: string) {
  const source = new XMLSerializer().serializeToString(svg);
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1408;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `practice-${month}.png`;
  link.click();
}

function RecapCard({ name, course, submissions }: Props) {
  const months = useMemo(() => groupByMonth(submissions), [submissions]);
  const keys = [...months.keys()].sort().reverse();
  const [month, setMonth] = useState(keys[0]);
  const [failed, setFailed] = useState(false);
  const card = useRef<SVGSVGElement>(null);
  const recap = useMemo(
    () => (month ? monthlyRecap(months, month) : null),
    [months, month],
  );
  if (!recap) return <p>No activity to recap yet.</p>;
  const scene = scenes[parseISO(month).getMonth()];
  const stats = [
    [QuizzesIcon, recap.quizzes, "Quizzes completed"],
    [ActiveDaysIcon, recap.activeDays, "Active days"],
    [StreakFlame, recap.streak, "Best streak (days)"],
    [HighestStreakIcon, recap.badges, "New badges"],
  ] as const;
  const max = Math.max(1, ...recap.daily);
  const step = 460 / recap.daily.length;
  const now = new Date();
  const today = month === format(now, "yyyy-MM") ? now.getDate() : null;
  return (
    <>
      <select
        aria-label="Recap month"
        value={month}
        onChange={(e) => {
          setMonth(e.target.value);
          setFailed(false);
        }}
        className="w-full rounded-xl border bg-card p-2 text-sm font-semibold"
      >
        {keys.map((key) => (
          <option key={key} value={key}>
            {format(parseISO(key), "MMMM yyyy")}
          </option>
        ))}
      </select>
      <svg
        ref={card}
        xmlns="http://www.w3.org/2000/svg"
        width="540"
        height="704"
        viewBox="0 0 540 704"
        className="h-auto w-full min-w-0 rounded-2xl"
        fontFamily="Arial, sans-serif"
        fill="white"
        role="img"
        aria-label={`${name}, ${course}, ${recap.title}. ${recap.quizzes} quizzes, ${recap.activeDays} active days, best streak of ${recap.streak} days, ${recap.badges} new badges. A ${scene.animal} with ${scene.fruit}.`}
      >
        <RecapScene scene={scene} />
        <text
          x="30"
          y="42"
          fontSize="17"
          fontWeight="bold"
          letterSpacing="2"
          fill="#fff"
        >
          HSGS • MONTHLY RECAP
        </text>
        <text x="28" y="97" fontSize="39" fontWeight="900">
          {recap.title}
        </text>
        <text x="30" y="140" fontSize="22" fontWeight="bold">
          {shorten(name, 21)}
        </text>
        <text x="30" y="170" fontSize="18" fill="#fff">
          {shorten(course, 28)}
        </text>
        <g transform="translate(0 104)">
          {stats.map(([Icon, value, label], i) => (
            <g
              key={label}
              transform={`translate(${28 + (i % 2) * 249} ${205 + Math.floor(i / 2) * 118})`}
            >
              <rect
                y="4"
                width="235"
                height="106"
                rx="20"
                fill="#120932"
                opacity=".17"
              />
              <rect width="235" height="106" rx="20" fill="#fff" />
              <svg aria-hidden x="18" y="16" width="46" height="46">
                <Icon className="" />
              </svg>
              <text
                x="77"
                y="53"
                fontSize="39"
                fontWeight="bold"
                fill="#352369"
              >
                {value}
              </text>
              <text
                x="21"
                y="85"
                fontSize="18"
                fontWeight="bold"
                fill="#655886"
              >
                {label}
              </text>
            </g>
          ))}
          <text x="32" y="475" fontSize="19" fontWeight="bold">
            Quizzes per day
          </text>
          {today && (
            <text x="498" y="475" textAnchor="end" fontSize="16">
              Through {format(now, "MMM d")}
            </text>
          )}
          {recap.daily.map((count, i) => {
            if (today && i >= today) return null;
            const height = count ? 8 + (count / max) * 52 : 5;
            return (
              <rect
                key={i}
                x={40 + i * step}
                y={550 - height}
                width={step - 4}
                height={height}
                rx="4"
                opacity={count ? 1 : 0.4}
                fill={count === max ? "#ffdb61" : count ? "#fff" : "white"}
              />
            );
          })}
          <text x="39" y="578" fontSize="16">
            1
          </text>
          <text x="498" y="578" textAnchor="end" fontSize="16">
            {recap.daily.length}
          </text>
        </g>
      </svg>
      <Button
        onClick={async () => {
          if (!card.current) return;
          setFailed(false);
          try {
            await saveCard(card.current, month);
          } catch {
            setFailed(true);
          }
        }}
      >
        <Download aria-hidden /> Download PNG
      </Button>
      {failed && (
        <p role="alert">
          Couldn’t save the recap. Try again or take a screenshot.
        </p>
      )}
    </>
  );
}

function shorten(text: string, limit: number) {
  const chars = Array.from(text);
  return chars.length > limit ? chars.slice(0, limit - 1).join("") + "…" : text;
}
