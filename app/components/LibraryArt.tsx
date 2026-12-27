import Mascot from "./Mascot";

export default function LibraryArt() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute bottom-0 right-0 w-[43%] max-w-40 sm:right-4 sm:max-w-80"
    >
      <Mascot
        place={3}
        className="absolute bottom-[17%] left-[29%] w-[42%] -rotate-6"
      />
      <svg className="relative" viewBox="0 0 320 160" fill="none">
        <path
          fill="#ffbd26"
          d="M69 17q1 13 13 15-12 2-13 15-2-13-13-15 11-2 13-15M244 26q1 9 10 10-9 2-10 11-2-9-11-11 9-1 11-10"
        />
        <path
          stroke="#a88afa"
          strokeWidth="5"
          strokeLinecap="round"
          d="M25 78l7-5m237-9 6-10m8 28 10-2M98 30l-5-8"
        />
        <ellipse
          cx="163"
          cy="153"
          rx="148"
          ry="7"
          fill="#462198"
          opacity=".18"
        />
        {["#8654ef", "#06b698", "#fa7851"].map((fill, i) => (
          <g
            key={fill}
            transform={`translate(${i === 1 ? 26 : 18} ${134 - i * 20})`}
          >
            <rect width="91" height="21" rx="7" fill={fill} />
            <path d="M90 5H14q-6 6 0 11h76" fill="#fff6d9" />
          </g>
        ))}
        <g transform="translate(233 99) rotate(-12)">
          <rect width="25" height="60" rx="4" fill="#7547cf" />
          <path d="M5 8h15M5 50h15" stroke="#bd9efa" strokeWidth="5" />
        </g>
        <rect x="269" y="103" width="23" height="51" rx="4" fill="#20baf2" />
        <path d="M274 113h13m-13 29h13" stroke="#9fe7ff" strokeWidth="5" />
        <path
          d="M89 103q46-8 71 9 32-17 71-9l-7 49q-35-6-64 6-30-12-64-6Z"
          fill="#6138c9"
        />
        <path
          d="M95 96q36-6 65 12 27-18 65-12l-6 49q-33-5-59 8-30-13-59-8Z"
          fill="#fff"
        />
        <path d="M160 108q27-18 65-12l-6 49q-33-5-59 8Z" fill="#fff2d8" />
        <path
          d="M110 110q17-1 35 6m-34 5q17-1 34 6m29-11q16-6 34-6m-34 17q16-6 33-6"
          stroke="#dfcdf0"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <path d="M181 143v17l7-5 7 5v-19" fill="#ff6348" />
      </svg>
    </div>
  );
}

export function BooksIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 40 40">
      {["#7548e7", "#13badc", "#ff8350"].map((fill, i) => (
        <g
          key={fill}
          transform={`translate(${i === 1 ? 7 : 3} ${25 - i * 11})`}
        >
          <rect width="30" height="11" rx="4" fill={fill} />
          <path d="M29 3H7a2.5 2.5 0 0 0 0 5h22" fill="#fff7df" />
        </g>
      ))}
    </svg>
  );
}

export function MysteryIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 40 40">
      <rect x="3" y="5" width="34" height="33" rx="9" fill="#ec8c09" />
      <rect x="3" y="2" width="34" height="32" rx="9" fill="#ffc319" />
      <path
        d="M14 14c0-8 13-8 13-1 0 5-7 4-7 9"
        stroke="white"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="20" cy="28" r="2.6" fill="white" />
    </svg>
  );
}
