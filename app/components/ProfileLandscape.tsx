import styles from "./ProfileLandscape.module.css";
import { useId, useEffect, useState } from "react";
import { Animal, Tree, Mountain, scenes } from "./RecapScene";
import type { ProfileTheme } from "~/lib/profile-themes";

export default function ProfileLandscape({
  theme,
  motion,
}: {
  theme: ProfileTheme;
  motion?: "playing" | "paused";
}) {
  const [hour, setHour] = useState(12);
  const live = !!motion;
  useEffect(() => {
    if (!live) return;
    const update = () => setHour(new Date().getHours());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [live]);
  const darkSky = hour >= 19 || hour < 6;
  const warmSky = hour < 9 || hour >= 16;
  const uid = useId();
  const { sky, sunset, ridge, ground, id } = theme;
  const scene = scenes[theme.animal];
  const night = id === "galaxy",
    winter = id === "alpine",
    ocean = id === "ocean";
  const tree = night ? scenes[11] : id === "gold" ? scenes[8] : scene;
  return (
    <svg
      aria-hidden
      viewBox="0 0 720 240"
      preserveAspectRatio="xMaxYMax slice"
      className={`absolute inset-0 size-full ${live ? styles.live : ""}`}
      data-motion={motion}
    >
      <defs>
        <linearGradient id={uid + "sky"} x2=".22" y2="1">
          <stop stopColor={sky} />
          <stop offset=".68" stopColor={sunset} />
        </linearGradient>
        <linearGradient id={uid + "fade"}>
          <stop stopColor={sky} />
          <stop offset=".3" stopColor={sky} stopOpacity=".95" />
          <stop offset=".65" stopColor={sky} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="720" height="240" fill={`url(#${uid}sky)`} />
      {live && !night && (darkSky || warmSky) && (
        <rect
          width="720"
          height="240"
          fill={darkSky ? "#151647" : "#ff7c33"}
          opacity={darkSky ? 0.64 : 0.35}
        />
      )}
      <circle cx="495" cy="97" r="79" fill="#fff" opacity=".09" />
      <circle cx="495" cy="97" r="58" fill="#fff" opacity=".12" />
      <circle cx="495" cy="97" r="40" fill={night ? "#ffe6aa" : "#fff8cb"} />
      {night ? (
        <>
          <ellipse
            cx="495"
            cy="97"
            rx="67"
            ry="13"
            fill="none"
            stroke="#ffb977"
            strokeWidth="7"
            transform="rotate(-21 495 97)"
          />
          <path d="M455 98a40 40 0 0 1 76-18" fill="#ffe6aa" />
          <path
            className={styles.meteor}
            d="M273 68l99-51m178 53 55-29"
            stroke="#fff"
            strokeWidth="2"
            opacity=".5"
          />
        </>
      ) : (
        <path
          fill="#fff"
          opacity=".55"
          className={styles.clouds}
          d="M279 73q12-15 25-10c12-37 50-28 52-7q18-4 27 17ZM522 89q10-12 26-10c8-21 39-21 47-1q22-1 28 11Z"
        />
      )}
      {Array.from({ length: night || darkSky ? 60 : 14 }, (_, i) => (
        <circle
          key={i}
          className={styles.star}
          style={{ animationDelay: `-${(i % 13) * 0.37}s` }}
          cx={275 + ((i * 101) % 445)}
          cy={9 + ((i * 59) % 141)}
          r={1 + (i % 3) * 0.6}
          fill="white"
          opacity=".65"
        />
      ))}
      <path
        fill={ridge}
        opacity=".48"
        d="M0 167L292 86 343 128 427 78 507 140 573 66 661 128 720 82V237H0Z"
      />
      {id === "volcano" ? (
        <>
          <path fill="#933653" d="M281 207L409 83H448L568 201Z" />
          <path
            fill="#ff6723"
            d="M408 83H448L496 132 452 111 468 166 427 106 374 139Z"
          />
          <path
            fill="#ffdb52"
            d="M409 83H447L469 109 435 95 440 125 424 98 401 110Z"
          />
          <path
            className={styles.burst}
            d="M417 71q-10-30-32-28m48 28q8-32 32-35m-42 21-3-25"
            fill="none"
            stroke="#ffd37a"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      ) : ocean ? (
        <>
          <path d="M220 131H720V240H220Z" fill="#15c7da" />
          <path
            className={styles.waves}
            d="M338 149h125m-47 22h99m51-25h83m-271 52h79"
            fill="none"
            stroke="#bafffa"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <g className={styles.boat}>
            <path fill="#8d4428" d="M405 146h54l-10 9h-34Z" />
            <path d="M433 95v47h-26Z" fill="white" />
            <path d="M437 105v37h21Z" fill="#ff8143" />
          </g>
        </>
      ) : id === "gold" ? (
        <g transform="translate(425 150)">
          {[-48, 0, 48].map((x) => (
            <g key={x} transform={`translate(${x} ${x ? 0 : -35})`}>
              <rect x="-20" y="-50" width="40" height="110" fill="#ffe3a2" />
              <path d="M-27-48L0-93 27-48Z" fill="#bd4937" />
              <path d="M-6-30h12v21H-6Z" fill="#924338" />
              <path
                className={styles.flag}
                d="M0-89v-21l27 7-27 7"
                fill="#ffbd00"
                stroke="#a1510d"
              />
            </g>
          ))}
        </g>
      ) : (
        <>
          <g transform="translate(402 64) scale(.96 .85)">
            <Mountain snow={winter} shade={ridge} />
          </g>
          <g transform="translate(560 120) scale(.8 .4)">
            <Mountain snow={winter} shade={ridge} />
          </g>
        </>
      )}
      <path
        d="M0 190Q158 116 372 172T720 132V240H0Z"
        fill={winter ? "#e2f8ff" : ocean ? "#ffdd86" : ridge}
      />
      <path
        d="M465 172Q346 196 441 200T378 240H490Q559 217 448 208T465 172"
        fill={winter ? "#72b4ec" : "#fff"}
        opacity={winter ? 1 : 0.38}
      />
      {[
        [350, 187, 0.32],
        [381, 185, 0.21],
        [516, 192, 0.42],
        [686, 217, 0.86],
        [718, 193, 1.13],
      ].map(([x, y, z]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${z})`}>
          <Tree {...tree} />
        </g>
      ))}
      <path d="M0 204Q211 140 380 212T720 189V240H0Z" fill={ground} />
      <path
        d="M463 239Q625 172 720 203V240Z"
        fill={winter ? "white" : sunset}
        opacity={winter ? 0.93 : 0.59}
      />
      {live &&
        (winter || id === "cherry" || id === "volcano" || id === "meadow") &&
        Array.from({ length: winter ? 26 : 13 }, (_, i) => {
          const ember = id === "volcano";
          const x = ember ? 412 + ((i * 13) % 36) : 255 + ((i * 73) % 455);
          return (
            <g key={i} transform={`translate(${x} ${ember ? 82 : -12})`}>
              <g
                className={ember ? styles.ember : styles.drift}
                style={{
                  animationDelay: `-${(i * 1.73) % 9}s`,
                  animationDuration: `${(ember ? 2 : 7) + (i % 4)}s`,
                }}
              >
                {winter || ember ? (
                  <circle
                    r={1.5 + (i % 3)}
                    fill={winter ? "white" : "#ffd747"}
                  />
                ) : (
                  <ellipse
                    className={styles.petal}
                    rx="5"
                    ry="2.5"
                    fill={id === "cherry" ? "#ffd3e3" : "#f9d7ff"}
                  />
                )}
              </g>
            </g>
          );
        })}
      <rect width="720" height="240" fill={`url(#${uid}fade)`} />
      <g transform="translate(600 163) scale(1.12) translate(-430 -127)">
        <Animal {...scene} />
      </g>
      {[
        [341, 90],
        [543, 61],
        [666, 139],
        [481, 183],
        [561, 123],
      ].map(([x, y], i) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${i % 2 ? 0.65 : 1})`}
          d="M0-11Q1-1 10 0Q1 1 0 11Q-1 1-10 0Q-1-1 0-11"
          fill="#ffe59c"
        />
      ))}
    </svg>
  );
}
