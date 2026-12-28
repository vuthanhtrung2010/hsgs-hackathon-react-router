import { useEffect, useState } from "react";

const palettes = [
  {
    name: "Winter",
    sky: "#86cafa",
    sun: "#fff3b3",
    ridge: "#729ddd",
    hill: "#bbdffe",
    ground: "#effaff",
    tree: "#24639a",
    tip: "#fff",
    fruit: "#ff7569",
  },
  {
    name: "Spring",
    sky: "#ffcadd",
    sun: "#fff2bf",
    ridge: "#b29acf",
    hill: "#98d596",
    ground: "#69bb88",
    tree: "#dd679b",
    tip: "#ffa7c6",
    fruit: "#fff2f6",
  },
  {
    name: "Summer",
    sky: "#70deff",
    sun: "#ffda46",
    ridge: "#44aab7",
    hill: "#83db83",
    ground: "#25ae83",
    tree: "#14865e",
    tip: "#77cb45",
    fruit: "#ffbb16",
  },
  {
    name: "Autumn",
    sky: "#ffd491",
    sun: "#fffaaf",
    ridge: "#d68c84",
    hill: "#efac49",
    ground: "#c76345",
    tree: "#bd4031",
    tip: "#fe852d",
    fruit: "#ffda45",
  },
];
export function season(month: number) {
  return palettes[Math.floor(((month + 1) % 12) / 3)];
}

function Motif({ month }: { month: number }) {
  const p = season(month);
  return (
    <svg viewBox="0 0 40 40" aria-hidden className="size-full overflow-visible">
      {p.name === "Winter" ? (
        <g
          stroke="#67cafa"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <path
              key={d}
              transform={`rotate(${d} 20 20)`}
              d="M20 20V2M14 6l6 6 6-6"
            />
          ))}
        </g>
      ) : p.name === "Spring" ? (
        <>
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse
              key={d}
              transform={`rotate(${d} 20 20)`}
              cx="20"
              cy="10"
              rx="8"
              ry="10"
              fill={p.tip}
            />
          ))}
          <circle cx="20" cy="20" r="6" fill="#ffc332" />
        </>
      ) : p.name === "Summer" ? (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <path
              key={d}
              transform={`rotate(${d} 20 20)`}
              d="M20 1v4"
              stroke="#ffae13"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          <circle cx="20" cy="20" r="11" fill={p.sun} />
        </>
      ) : (
        <>
          <path
            d="M18 35 4 24l4-2-6-10 12 3L19 1l6 13 12-4-4 12 5 1-14 12Z"
            fill={p.tip}
          />
          <path
            d="M21 39 20 13m0 14-9-7m9 7 9-8"
            stroke={p.tree}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

export function SeasonalDecor() {
  const [month, setMonth] = useState<number>();
  useEffect(() => setMonth(new Date().getMonth()), []);
  if (month == null) return null;
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden xl:block"
      >
        {[0, 1].map((side) => (
          <div
            key={side}
            className="absolute inset-y-0 w-[min(10rem,calc((100vw-76rem)/2))]"
            style={side ? { right: 0 } : { left: 0 }}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="absolute opacity-35"
                style={{
                  width: 12 + ((i * 7) % 19) + "%",
                  left: ((i * 37 + side * 33) % 68) + "%",
                  top: 12 + i * 13 + side * 4 + "%",
                  rotate: i * 40 + "deg",
                }}
              >
                <Motif month={month} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

export function LogoSeason() {
  const [month, setMonth] = useState<number>();
  useEffect(() => setMonth(new Date().getMonth()), []);
  if (month == null) return null;
  return (
    <span
      aria-hidden
      className="absolute -right-2 -top-2 size-5 rotate-12 drop-shadow-sm"
    >
      <Motif month={month} />
    </span>
  );
}

export function SeasonalHills({ month }: { month: number }) {
  const p = season(month),
    snow = p.name === "Winter";
  return (
    <svg aria-hidden viewBox="0 0 360 150" className="block w-full" fill="none">
      <circle cx="234" cy="53" r="40" fill={p.sun} opacity=".28" />
      <circle cx="234" cy="53" r="29" fill={p.sun} />
      <path
        d="M26 60h75a10 10 0 0 0-12-12q-7-24-30-9-17-3-18 11-15-4-15 10M270 31h68q0-11-13-9-11-20-28-5-23-4-27 14"
        fill="white"
        opacity=".8"
      />
      <path
        d="M0 107 55 70 85 82 147 22 209 85 242 68 275 83 324 49 360 67V150H0Z"
        fill={p.ridge}
      />
      <path d="m147 22 62 63-25 10-37-42-30 13Z" fill="#20215a" opacity=".16" />
      <path
        d="m113 55 34-33 36 36-21-6-9 9-12-13-10 10-4-6Z"
        fill="#fff"
        opacity={snow ? 1 : 0.7}
      />
      <path d="M0 75Q76 65 153 104Q261 61 360 96V150H0" fill={p.hill} />
      <path d="M0 95Q76 84 181 119Q301 83 360 77V150H0" fill={p.ground} />
      <path d="M156 150q87-17 27-26t28-20q-60 11-7 17t34 29" fill={p.sky} />
      {[
        [-1, 127, 1.4],
        [38, 132, 1],
        [78, 113, 0.65],
        [104, 124, 0.8],
        [281, 114, 0.85],
        [323, 122, 1.3],
        [356, 135, 0.9],
      ].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <ellipse rx="20" ry="4" fill="#242055" opacity=".12" />
          <path
            d="M0 0V-31"
            stroke="#784936"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {snow ? (
            <>
              {[0, -15, -30].map((dy, i) => (
                <g
                  key={dy}
                  transform={`translate(0 ${dy}) scale(${1 - i * 0.16})`}
                >
                  <path
                    d="M-23-16 0-52 23-16Q24-10 0-10T-23-16"
                    fill={p.tree}
                  />
                  <path
                    d="M-21-22-3-54Q0-59 3-54L21-22Q12-17 8-22 0-13-6-22Q-15-17-21-22"
                    fill="white"
                  />
                </g>
              ))}
            </>
          ) : (
            <>
              <rect
                x="-22"
                y="-70"
                width="44"
                height="58"
                rx="22"
                fill={p.tree}
              />
              <rect
                x="-21"
                y="-72"
                width="40"
                height="48"
                rx="20"
                fill={p.tip}
              />
              <path
                d="M-14-50q1-10 9-13"
                stroke="#fff"
                opacity=".38"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <g fill={p.fruit}>
                <circle cx="8" cy="-55" r="4" />
                <circle cx="-9" cy="-38" r="4" />
                <circle cx="12" cy="-31" r="3" />
              </g>
            </>
          )}
        </g>
      ))}
      {snow &&
        Array.from({ length: 32 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 73) % 360}
            cy={(i * 43) % 120}
            r={1 + (i % 3) * 0.6}
            fill="white"
            opacity=".85"
          />
        ))}
    </svg>
  );
}
