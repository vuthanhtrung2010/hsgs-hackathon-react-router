import Mascot from "./Mascot";
import { QuizzesIcon } from "./ActivityStatIcons";

export default function StudyScene() {
  return (
    <div
      aria-hidden
      className="study-scene relative isolate mx-auto aspect-[560/450] w-full max-w-[580px]"
    >
      <svg
        viewBox="0 0 560 450"
        className="absolute inset-0 size-full"
        fill="none"
      >
        <defs>
          <path
            id="study-star"
            d="M0-17Q2-3 14 0Q2 2 0 17Q-3 2-14 0Q-2-3 0-17"
            fill="#ffbe12"
          />
          <path
            id="study-cloud"
            d="M0 0Q-10-2-6-10T12-19C15-58 68-55 73-23Q101-31 108-7Q110 0 103 0Z"
            fill="white"
          />
        </defs>
        <circle
          cx="282"
          cy="226"
          r="200"
          fill="currentColor"
          className="text-[#e6dfff] dark:text-[#382863]"
        />
        <circle
          cx="282"
          cy="226"
          r="170"
          fill="currentColor"
          className="text-[#dbd1ff] dark:text-[#49377a]"
        />
        <g className="dark:opacity-30">
          <use href="#study-cloud" transform="translate(38 148) scale(.95)" />
          <use href="#study-cloud" transform="translate(385 115) scale(.65)" />
          <use href="#study-cloud" transform="translate(446 276) scale(.92)" />
        </g>
        <ellipse
          cx="281"
          cy="409"
          rx="181"
          ry="16"
          fill="#6844d6"
          opacity=".16"
        />
        <g className="study-sparkles">
          <use href="#study-star" x="35" y="229" />
          <use href="#study-star" x="178" y="94" />
          <use href="#study-star" x="385" y="62" />
          <use href="#study-star" x="518" y="312" />
          <use href="#study-star" transform="translate(404 154) scale(.55)" />
          <use href="#study-star" transform="translate(67 337) scale(.75)" />
        </g>
        <path
          d="M90 283C-27 298 -7 184 43 187C87 191 38 232 34 165Q32 131 59 111M473 224C579 228 549 142 518 155C487 168 535 193 527 134Q523 100 486 88"
          stroke="#a890ef"
          strokeWidth="3"
          strokeDasharray="5 10"
          strokeLinecap="round"
        />
        <g transform="translate(475 68) rotate(32)" className="study-pencil">
          <rect x="-15" y="-44" width="30" height="88" rx="7" fill="#ff9a18" />
          <path d="M-15-28H5V44H-15Z" fill="#ffcf21" />
          <path d="M-15-30V-45Q-15-51-8-51H8Q15-51 15-45V-30Z" fill="#ff637a" />
          <path d="M-15-34H15V-23H-15Z" fill="#8192d7" />
          <path d="M-15 40L0 68L15 40Z" fill="#ffd6a4" />
          <path d="M-6 57L0 68L6 57Z" fill="#322750" />
        </g>
        <g strokeWidth="7" strokeLinecap="round">
          <path d="M150 310l-6 11M118 187l-8-6M426 384l7 9" stroke="#fd8880" />
          <path d="M353 102l8-10M200 137l-9-10M487 359l8-5" stroke="#9274ed" />
        </g>
      </svg>
      <div className="study-check absolute left-[10%] top-[10%] w-[14%] -rotate-12">
        <QuizzesIcon className="w-full" />
      </div>
      <div className="study-friends absolute inset-0">
        <Mascot place={1} className="absolute left-[29%] top-[19%] w-[42%]" />
        <Mascot
          place={2}
          className="absolute left-[8%] top-[27%] w-[29%] -rotate-12"
        />
        <Mascot
          place={3}
          className="absolute right-[7%] top-[27%] w-[30%] rotate-12"
        />
        <svg
          viewBox="0 0 560 450"
          className="absolute inset-0 size-full"
          fill="none"
        >
          <defs>
            <g id="book-half">
              <path
                d="M280 293Q213 242 94 259L116 368Q201 359 280 406Z"
                fill="#392593"
                stroke="#392593"
                strokeWidth="16"
                strokeLinejoin="round"
              />
              <path
                d="M280 289Q213 230 97 247L117 349Q200 352 280 390Z"
                fill="#c8b5ff"
              />
              <path
                d="M280 283Q222 230 105 236L122 338L280 381Z"
                fill="white"
                stroke="#f5f1ff"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <path
                d="M280 290Q211 238 115 243"
                stroke="#cec1ff"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M280 293Q215 244 96 256L117 360Q199 354 280 397Z"
                fill="#7042dd"
                stroke="#7042dd"
                strokeWidth="14"
                strokeLinejoin="round"
              />
              <path
                d="M265 300Q217 260 112 267"
                stroke="#996fff"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M267 388Q193 354 125 356L110 279Q139 341 267 388"
                fill="#5d37ca"
              />
            </g>
          </defs>
          <use href="#book-half" />
          <use href="#book-half" transform="translate(560 0) scale(-1 1)" />
          <rect
            x="263"
            y="286"
            width="34"
            height="124"
            rx="12"
            fill="#4a2ab0"
          />
          <path d="M349 375L355 412L370 400L389 407L382 367Z" fill="#ff5d73" />
          <path
            d="M197 280L207 299L229 305L215 319L218 341L198 329L180 336L182 316L166 297L188 299Z"
            fill="#ffcf25"
            stroke="#ffcf25"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <g fill="#ffc546">
            <rect
              x="210"
              y="231"
              width="47"
              height="37"
              rx="17"
              transform="rotate(14 210 231)"
            />
            <rect
              x="304"
              y="242"
              width="47"
              height="37"
              rx="17"
              transform="rotate(-14 304 242)"
            />
          </g>
          <rect
            x="69"
            y="259"
            width="45"
            height="34"
            rx="17"
            fill="#429ff3"
            transform="rotate(-12 69 259)"
          />
          <rect
            x="454"
            y="250"
            width="45"
            height="34"
            rx="17"
            fill="#ff9251"
            transform="rotate(12 454 250)"
          />
        </svg>
      </div>
    </div>
  );
}
