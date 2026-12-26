import { Link } from "react-router";
import { HighestStreakIcon } from "./ActivityStatIcons";
import type { LeaderboardUser } from "~/lib/leaderboard-utils";

const medals = [
  "bg-[#ffcf32] text-[#824400] border-[#ffe985] shadow-[0_3px_0_#ef9400]",
  "bg-[#c8d7f1] text-[#41527c] border-[#ecf4ff] shadow-[0_3px_0_#849bc8]",
  "bg-[#ffad72] text-[#873800] border-[#ffd1a5] shadow-[0_3px_0_#d36d40]",
];

export function RankMedal({ place }: { place: number }) {
  return (
    <span
      aria-label={`Rank ${place}`}
      className={`inline-grid size-7 shrink-0 place-items-center rounded-full text-sm font-extrabold tabular-nums ${place <= 3 ? "border-[3px] " + medals[place - 1] : "text-muted-foreground font-medium"}`}
    >
      {place}
    </span>
  );
}

function Mascot({ place }: { place: number }) {
  return (
    <div
      aria-hidden
      className={`relative z-10 mx-auto -mb-2 origin-bottom motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 ${place === 1 ? "w-20 sm:w-24" : "w-16 sm:w-20"}`}
    >
      {place === 1 && (
        <HighestStreakIcon className="absolute -top-[22%] left-[30%] w-[40%] -rotate-6" />
      )}
      <svg viewBox="0 0 100 88" fill="none">
        {place === 1 ? (
          <>
            <path
              d="M15 25Q14 9 31 12Q51 -1 69 12Q87 10 86 27Q103 37 93 54Q97 74 78 76Q50 89 22 76Q3 74 7 54Q-2 35 15 25"
              fill="#ef7221"
            />
            <circle cx="24" cy="31" r="12" fill="#ffcd48" />
            <circle cx="76" cy="31" r="12" fill="#ffcd48" />
            <rect x="17" y="20" width="66" height="55" rx="26" fill="#ffbe33" />
            <path d="M35 20Q37 33 51 32L47 25L61 29L57 18" fill="#ef8122" />
            <ellipse cx="50" cy="59" rx="18" ry="13" fill="#fff3c5" />
            <path
              d="M45 52Q50 49 55 52Q55 58 50 58Q45 58 45 52"
              fill="#713e25"
            />
            <path
              d="M43 61Q46 65 50 61Q54 65 57 61"
              stroke="#713e25"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        ) : place === 2 ? (
          <>
            <path
              d="M8 77C-1 60 15 47 15 38C17 -5 84 -5 86 39C86 51 103 65 92 77L79 70H21Z"
              fill="#3497e9"
            />
            <path d="M22 48Q21 18 50 31Q79 18 78 48L81 73H19Z" fill="#fff" />
            <path d="M40 56Q50 46 60 56Q50 70 40 56" fill="#ff9e09" />
            <path d="M14 64Q50 75 86 64L83 78H17Z" fill="#1e69bd" />
          </>
        ) : (
          <>
            <path
              d="M14 42L12 12Q13 2 22 9L40 25H60L78 9Q87 2 88 12L86 42Q103 79 50 79Q-3 79 14 42"
              fill="#ff824c"
            />
            <path d="M21 31L19 17L32 27M79 31L81 17L68 27" fill="#a93a41" />
            <path
              d="M9 49Q29 46 50 61Q71 46 91 49Q86 77 50 77Q14 77 9 49"
              fill="#fff2d9"
            />
            <path d="M43 56Q50 53 57 56Q50 68 43 56" fill="#36293d" />
          </>
        )}
        {[1, -1].map((side) => (
          <g key={side} transform={`translate(50 0) scale(${side} 1)`}>
            <rect x="11" y="38" width="8" height="12" rx="4" fill="#28223c" />
            <circle cx="14" cy="41" r="1.6" fill="white" />
            <ellipse cx="24" cy="53" rx="5" ry="3" fill="#ff847b" />
            <rect
              x="13"
              y="67"
              width="21"
              height="17"
              rx="8"
              fill={["", "#ffca48", "#ffad1b", "#ff9350"][place]}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function LeaderboardPodium({
  leaders,
}: {
  leaders: LeaderboardUser[];
}) {
  return (
    <ol
      aria-label="Top rated students"
      className="relative flex w-full max-w-xl items-end justify-center gap-1.5 px-2 pt-9 sm:gap-3 sm:px-5"
    >
      {leaders.map((user, index) => {
        const place = index + 1;
        return (
          <li
            key={user.id}
            className={`w-1/3 min-w-0 ${place === 1 ? "order-2" : place === 2 ? "order-1" : "order-3"}`}
          >
            <Link
              to={`/user/${user.id}`}
              title={user.name}
              className="group block rounded-t-2xl focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Mascot place={place} />
              <div
                className={`relative rounded-t-2xl border-t-4 border-white/30 bg-linear-to-b px-1 pt-3 text-center text-white ${place === 1 ? "h-32 from-[#8957fc] to-[#5834bf]" : place === 2 ? "h-28 from-[#8573e8] to-[#5844b5]" : "h-[6.5rem] from-[#9676e9] to-[#6745bf]"}`}
              >
                <span className="absolute -top-4 left-1.5 z-20 sm:left-3">
                  <RankMedal place={place} />
                </span>
                <span className="flex min-h-9 items-center justify-center px-1 text-xs font-semibold leading-[18px] sm:text-sm">
                  <span className="line-clamp-2 wrap-anywhere group-hover:underline">
                    {user.name}
                  </span>
                </span>
                <strong className="mt-1 block text-xl font-extrabold tabular-nums sm:text-2xl">
                  {Math.round(user.course.rating)}
                </strong>
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
