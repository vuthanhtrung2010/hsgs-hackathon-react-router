// Inline SVG keeps the exported card independent of remote images and fonts.
export const scenes = [
  {
    animal: "polar bear",
    fruit: "orange",
    tree: "pine",
    sky: "#194a83",
    base: "#167c96",
    foliage: "#44b7bf",
    fur: "#e6f7ff",
    accent: "#83c7eb",
    crop: "#ff9426",
  },
  {
    animal: "rabbit",
    fruit: "peach",
    tree: "blossom",
    sky: "#913261",
    base: "#bd4767",
    foliage: "#ff98b4",
    fur: "#fff6ea",
    accent: "#ff9cab",
    crop: "#ff826e",
  },
  {
    animal: "panda",
    fruit: "strawberry",
    tree: "bamboo",
    sky: "#116257",
    base: "#328150",
    foliage: "#9add55",
    fur: "#fffaf0",
    accent: "#25304b",
    crop: "#ff454d",
  },
  {
    animal: "cat",
    fruit: "cherries",
    tree: "blossom",
    sky: "#66349e",
    base: "#9a52a1",
    foliage: "#f6adff",
    fur: "#ffbe52",
    accent: "#ea7636",
    crop: "#ed214e",
  },
  {
    animal: "frog",
    fruit: "mango",
    tree: "orchard",
    sky: "#155873",
    base: "#088674",
    foliage: "#55dba2",
    fur: "#9bde42",
    accent: "#59ad32",
    crop: "#ffc52b",
  },
  {
    animal: "monkey",
    fruit: "banana",
    tree: "palm",
    sky: "#075988",
    base: "#087baf",
    foliage: "#40d9a5",
    fur: "#ae5831",
    accent: "#ffc181",
    crop: "#ffdd39",
  },
  {
    animal: "tiger",
    fruit: "watermelon",
    tree: "palm",
    sky: "#ab3a40",
    base: "#d3612d",
    foliage: "#69cc73",
    fur: "#ff9825",
    accent: "#692f26",
    crop: "#ff5256",
  },
  {
    animal: "koala",
    fruit: "grapes",
    tree: "orchard",
    sky: "#3b459b",
    base: "#6970b9",
    foliage: "#77d9b1",
    fur: "#b7d1e9",
    accent: "#7386b4",
    crop: "#984ae6",
  },
  {
    animal: "fox",
    fruit: "pear",
    tree: "orchard",
    sky: "#874226",
    base: "#b66325",
    foliage: "#ffbc47",
    fur: "#fd752e",
    accent: "#a33b24",
    crop: "#b6e639",
  },
  {
    animal: "raccoon",
    fruit: "apple",
    tree: "maple",
    sky: "#542770",
    base: "#985368",
    foliage: "#ff8050",
    fur: "#adadc2",
    accent: "#34334d",
    crop: "#ff454e",
  },
  {
    animal: "bear",
    fruit: "persimmon",
    tree: "maple",
    sky: "#803543",
    base: "#ad5545",
    foliage: "#ffab3c",
    fur: "#bc7348",
    accent: "#774326",
    crop: "#ff821d",
  },
  {
    animal: "reindeer",
    fruit: "holly berries",
    tree: "pine",
    sky: "#222967",
    base: "#5151ac",
    foliage: "#3ca296",
    fur: "#df9853",
    accent: "#874529",
    crop: "#f42f49",
  },
] as const;
type Scene = (typeof scenes)[number];

export function Tree({ tree, foliage }: Scene) {
  return (
    <g fill={foliage}>
      <path d="M-6 0L-3-104H4L7 0Z" fill="#794040" />
      {tree === "pine" ? (
        [-50, -83, -113].map((y, i) => (
          <g key={y} transform={`translate(0 ${y}) scale(${1 - i * 0.16})`}>
            <path d="M0-67L-46 5Q0 23 46 5Z" />
            <path
              d="M0-67L-49 4Q-37 17-25 7Q-10 22 0 11Q16 22 25 7Q38 17 49 4L35-16Q21-4 12-14Q0-4-13-14Q-25-5-35-16Z"
              fill="#e7faff"
            />
          </g>
        ))
      ) : tree === "palm" ? (
        <g transform="translate(0 -100)">
          {[-75, -35, 10, 55, 95].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 0Q-36-41 8-81L6-52 15-58Q23-28 0 0"
            />
          ))}
          <circle r="11" fill="#b06b3c" />
        </g>
      ) : tree === "bamboo" ? (
        [-26, 0, 26].map((x) => (
          <g key={x} transform={`translate(${x}) rotate(${x / 3})`}>
            <path
              stroke={foliage}
              strokeWidth="9"
              strokeDasharray="30 3"
              d="M0 0V-161"
            />
            <path d="M0-90Q-36-85-36-120Q-12-115 0-90M0-123Q2-152 32-151Q26-126 0-123" />
          </g>
        ))
      ) : (
        <>
          <path d="M0-48L-32-92M0-63L35-107" stroke="#794040" strokeWidth="7" />
          {[
            [0, -135],
            [-28, -95],
            [27, -91],
            [0, -83],
          ].map(([x, y]) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              {tree === "maple" ? (
                <path d="M0-48L15-25 36-31 34-7 51 9 18 25 0 43-17 28-43 15-32-7-36-32-15-25Z" />
              ) : (
                <circle r="38" />
              )}
              <circle cx="-9" cy="-13" r="7" fill="#fff" opacity=".42" />
              <circle cx="9" cy="-3" r="4" fill="#fff" opacity=".52" />
            </g>
          ))}
        </>
      )}
    </g>
  );
}

function Fruit({ fruit, crop }: Scene) {
  return (
    <g fill={crop} transform="translate(0 54) rotate(-10) scale(.9)">
      {fruit === "watermelon" ? (
        <>
          <path
            d="M-31-11A31 31 0 0 0 31-11"
            stroke="#69cc37"
            strokeWidth="6"
          />
          {[-12, 0, 12].map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy={x ? 0 : 8}
              rx="2"
              ry="3"
              fill="#542431"
            />
          ))}
        </>
      ) : fruit === "banana" ? (
        <path
          d="M-27-19Q-20 10 25-3Q-8 41-30-7L-31-20Z"
          stroke="#ed9d13"
          strokeWidth="3"
        />
      ) : (
        <>
          <path
            d="M0-6Q-6-23 6-29"
            fill="none"
            stroke="#734020"
            strokeWidth="4"
          />
          {fruit === "cherries" || fruit === "holly berries" ? (
            <>
              <path
                d="M-13 5L0-21 13 5"
                stroke="#5e962d"
                strokeWidth="3"
                fill="none"
              />
              <circle cx="-12" cy="5" r="13" />
              <circle cx="12" cy="5" r="13" />
              {fruit === "holly berries" && <circle cy="-6" r="12" />}
            </>
          ) : fruit === "grapes" ? (
            [
              [0, 15],
              [-10, 1],
              [10, 1],
              [-15, -12],
              [15, -12],
              [0, -12],
            ].map(([x, y]) => (
              <circle
                key={x + "," + y}
                cx={x}
                cy={y}
                r="10"
                stroke="#6f35b4"
                strokeWidth="2"
              />
            ))
          ) : fruit === "pear" ? (
            <path d="M-10-14Q0-31 10-14C13 0 24 0 22 12C20 29-20 29-22 12C-24 0-13 0-10-14" />
          ) : fruit === "strawberry" ? (
            <>
              <path d="M0 25C-35-7-25-23 0-20C25-23 35-7 0 25" />
              <path
                d="M-9-5h1M8-6h1M0 6h1"
                stroke="#ffe28b"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          ) : fruit === "apple" || fruit === "peach" ? (
            <path d="M0-15C-38-33-26 26 0 20C26 26 38-33 0-15" />
          ) : (
            <ellipse
              rx={fruit === "mango" ? 17 : 23}
              ry={fruit === "mango" ? 25 : 20}
              transform="rotate(25)"
            />
          )}
          <path d="M3-16Q8-31 25-21Q20-11 3-16" fill="#70cb38" />
          <circle cx="-10" cy="-6" r="4" fill="white" opacity=".45" />
        </>
      )}
    </g>
  );
}

export function Animal(scene: Scene) {
  const { animal, fur, accent } = scene;
  const pointed = ["fox", "cat", "raccoon"].includes(animal);
  return (
    <g transform="translate(430 127)" fill={fur}>
      <rect x="-46" y="17" width="92" height="82" rx="40" />
      <ellipse cy="68" rx="35" ry="30" fill="#fff1d4" />
      {[-1, 1].map((side) => (
        <g transform={`scale(${side} 1)`} key={side}>
          {animal === "reindeer" && (
            <path
              d="M27-36Q53-62 45-88M44-59Q67-61 68-77M46-73L29-83"
              stroke="#ffca79"
              strokeLinecap="round"
              strokeWidth="10"
              fill="none"
            />
          )}
          {animal === "rabbit" ? (
            <g transform="rotate(14 28 -36)">
              <rect x="13" y="-103" rx="17" width="34" height="85" />
              <rect
                x="21"
                y="-92"
                width="18"
                height="55"
                rx="9"
                fill={accent}
              />
            </g>
          ) : pointed || animal === "reindeer" ? (
            <>
              <path d="M16-36L54-65Q62-66 54-5Z" />
              <path d="M34-36L49-54 50-25Z" fill={accent} />
            </>
          ) : (
            <g
              transform={
                animal === "frog"
                  ? "translate(29 -33)"
                  : animal === "koala"
                    ? "translate(54 -26) scale(1.3)"
                    : animal === "monkey"
                      ? "translate(56 -5)"
                      : "translate(41 -36)"
              }
            >
              <circle r="23" fill={animal === "panda" ? accent : fur} />
              <circle r="13" fill={animal === "frog" ? fur : accent} />
            </g>
          )}
        </g>
      ))}
      <rect x="-58" y="-47" width="116" height="91" rx="43" />
      {animal === "reindeer" && (
        <path
          d="M-54 0H54L49 17H-49Z"
          transform="translate(0 31)"
          fill="#ef3748"
        />
      )}
      {(animal === "tiger" || animal === "cat") && (
        <path
          d="M-21-46L-13-27-9-47H9L13-27 21-46Q0-49-21-46M-5-47L0-24 5-47"
          fill={accent}
        />
      )}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {animal === "fox" && (
            <path d="M0 32Q19-2 57-2Q55 43 0 43Z" fill="#fff3d9" />
          )}
          {["panda", "raccoon", "monkey"].includes(animal) && (
            <ellipse
              cx="24"
              cy="-4"
              rx={animal === "monkey" ? 26 : 17}
              ry={animal === "monkey" ? 30 : 21}
              fill={accent}
              transform="rotate(-24 24 -4)"
            />
          )}
          <g
            transform={
              animal === "frog" ? "translate(28 -25)" : "translate(23 -6)"
            }
          >
            {animal === "frog" && <circle r="17" fill="#fff" />}
            <g data-eye="">
              <rect x="-7" y="-9" width="14" height="20" rx="7" fill="#291e3c" />
              <circle cx="-2" cy="-4" r="3" fill="white" />
            </g>
          </g>
          <ellipse cx="39" cy="10" rx="9" ry="5" fill="#ff8e88" />
        </g>
      ))}
      {animal !== "frog" && (
        <>
          <ellipse cy="18" rx="23" ry="16" fill="#fff2d9" />
          <ellipse
            cy="10"
            rx={animal === "reindeer" ? 11 : 8}
            ry={animal === "koala" ? 13 : 6}
            fill={animal === "reindeer" ? "#ed3049" : "#37253c"}
          />
        </>
      )}
      <path
        d="M-8 20Q0 27 8 20"
        stroke="#39243a"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <Fruit {...scene} />
      {[-1, 1].map((side) => (
        <ellipse
          key={side}
          cx={side * 32}
          cy="56"
          rx="13"
          ry="15"
          fill={fur}
          stroke="#49233b"
          strokeOpacity=".13"
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

export function Mountain({ snow, shade }: { snow: boolean; shade: string }) {
  return (
    <>
      <path
        d="M-169 167L-86 85-69 79-18 12 0 0 38 46 54 53 84 92 102 101 171 167Z"
        fill={shade}
      />
      <path
        d="M0 0L-17 61 3 52-33 120-80 167H-169L-86 85-69 79-18 12Z"
        fill="#fff"
        opacity=".25"
      />
      <path
        d="M0 0L38 46 54 53 84 92 102 101 171 167H124L47 82 51 99 21 62Z"
        fill="#291048"
        opacity=".23"
      />
      <path
        d="M-70 80L-18 12 0 0 38 46 54 53 74 79 37 58 42 75 13 48-5 62-4 37-34 66-32 53Z"
        fill={snow ? "#f5fdff" : "#ffe4b7"}
        opacity={snow ? 1 : 0.55}
      />
      <path
        d="M0 0L-4 37-5 62 13 48 42 75 37 58 74 79 54 53 38 46Z"
        fill={snow ? "#c4dcff" : shade}
        opacity=".65"
      />
    </>
  );
}

export default function RecapScene({ scene }: { scene: Scene }) {
  const snow = scene.tree === "pine";
  const tropical =
    scene.tree === "palm" ||
    scene.animal === "frog" ||
    scene.animal === "koala";
  const autumn = scene.tree === "maple" || scene.animal === "fox";
  const horizon = snow
    ? "#95cbff"
    : tropical
      ? "#ffca86"
      : autumn
        ? "#ffbd76"
        : "#ffd6e1";
  const ridge = snow
    ? "#718cdc"
    : tropical
      ? "#368ca2"
      : autumn
        ? "#bf6265"
        : "#9675b3";
  const meadow = snow
    ? "#c6e5ff"
    : tropical
      ? "#87d86e"
      : autumn
        ? "#ffa648"
        : "#97d894";
  return (
    <g aria-hidden>
      <defs>
        <linearGradient id="recapSky" x2="0" y2="1">
          <stop stopColor={scene.sky} />
          <stop offset=".33" stopColor={scene.base} />
          <stop offset=".78" stopColor={horizon} />
        </linearGradient>
        <linearGradient id="recapShade">
          <stop stopColor={scene.sky} />
          <stop offset=".72" stopColor={scene.sky} stopOpacity=".83" />
          <stop offset="1" stopColor={scene.sky} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="recapValley" x2="0" y2="1">
          <stop stopColor={scene.base} />
          <stop offset="1" stopColor={scene.sky} />
        </linearGradient>
        <radialGradient id="recapLight">
          <stop stopColor="#fff3b6" stopOpacity=".72" />
          <stop offset="1" stopColor="#ffdc88" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="540" height="704" fill="url(#recapValley)" />
      <rect width="540" height="272" fill="url(#recapSky)" />
      <circle cx="430" cy="103" r="132" fill="url(#recapLight)" />
      <circle cx="430" cy="103" r="46" fill={snow ? "#fffbe2" : "#fff2ae"} />
      <g fill="white" opacity=".55">
        <path d="M286 55Q291 45 306 47C313 25 340 28 345 43Q367 40 372 55ZM459 119Q471 105 489 109C496 83 529 83 538 101L555 119Z" />
        <path d="M361 115h113q-2-5-32-4t-38-3q-17-5-43 7" />
      </g>
      <g opacity=".52" fill={ridge}>
        <path d="M0 181L109 103 158 142 218 82 333 191 408 127 435 138 498 68 540 112V258H0Z" />
      </g>
      <g
        transform={
          tropical
            ? "translate(341 132) scale(.9 .55)"
            : "translate(346 91) scale(.95 .87)"
        }
      >
        <Mountain snow={snow} shade={ridge} />
      </g>
      <g transform="translate(218 152) scale(.72 .55)">
        <Mountain snow={snow} shade={ridge} />
      </g>
      <path
        fill={scene.base}
        d="M0 230Q110 170 168 192T292 205Q423 151 540 162V295H0Z"
      />
      <path
        fill={meadow}
        d="M0 225Q132 187 215 213Q277 228 354 200T540 185V323H0Z"
      />
      {tropical ? (
        <>
          <path fill="#36b9ce" d="M120 204H425V310H217Q242 261 120 204" />
          <path
            d="M121 204Q145 228 220 245T233 305H92Z"
            fill="#ffdc8d"
            stroke="#fff4d2"
            strokeWidth="4"
          />
          <path
            d="M203 214H257M301 223H370M260 238H297M312 259H355M277 274H322"
            stroke="#a5f7fb"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M258 218H304L296 226H265Z" fill="#ae4724" />
          <path d="M281 178V215H258Z" fill="#fff9df" />
          <path d="M284 187V215H304Z" fill="#ff7b56" />
        </>
      ) : autumn ? (
        <>
          <path fill="#dc6743" d="M64 251Q235 187 466 260V312H200Z" />
          <path fill="#ffcd5a" d="M88 262Q196 257 311 223T567 231V320H113Z" />
          <path
            fill="#f69233"
            d="M62 275Q264 263 387 221Q273 275 62 285ZM160 309Q333 269 391 240Q321 292 160 319Z"
          />
        </>
      ) : (
        <>
          <path
            d="M315 211C202 235 400 228 304 250S217 276 388 315H165C53 261 296 253 299 242S211 226 315 211"
            fill={snow ? "#649edf" : "#41b7cb"}
          />
          <path
            d="M310 213Q259 225 311 228M314 249Q182 272 265 291"
            stroke="#fff"
            opacity=".75"
            fill="none"
            strokeWidth="3"
          />
        </>
      )}
      <path d="M0 0H342V186Q324 219 0 218Z" fill="url(#recapShade)" />
      {(snow || autumn) && (
        <g transform="translate(206 215)">
          <rect x="7" y="-19" width="33" height="23" fill="#8d4737" />
          <path
            d="M0-16L23-35 48-16Z"
            fill="#c85831"
            stroke={snow ? "#fff" : "#88352b"}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M17-9v8m12-8v8" stroke="#ffdc70" strokeWidth="6" />
        </g>
      )}
      {!snow &&
        !autumn &&
        !tropical &&
        Array.from({ length: 24 }, (_, i) => (
          <ellipse
            key={i}
            cx={100 + ((i * 37) % 146)}
            cy={230 + ((i * 17) % 22)}
            rx={2 + (i % 3)}
            ry="2"
            fill={i % 2 ? "#fff" : "#ffde77"}
          />
        ))}
      {[
        [5, 264, 0.37],
        [56, 250, 0.35],
        [101, 236, 0.21],
        [122, 232, 0.28],
        [147, 232, 0.17],
        [168, 226, 0.14],
        [348, 224, 0.19],
        [376, 223, 0.3],
        [499, 225, 0.53],
        [535, 223, 0.79],
      ]
        .filter(([x]) => !tropical || x < 146 || x > 370)
        .map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <Tree {...scene} />
          </g>
        ))}
      <path
        fill={scene.foliage}
        d="M0 247Q85 224 154 264L214 303Q254 319 329 279Q428 222 540 226V345H0Z"
      />
      <path
        d="M0 238Q65 221 137 249T215 300Q117 245 0 273ZM284 302Q423 208 540 218V280Q454 241 284 302Z"
        fill={snow ? "#fff" : meadow}
      />
      <g transform="translate(24 307) scale(.68)">
        <Tree {...scene} />
      </g>
      <g transform="translate(529 306) scale(.67)">
        <Tree {...scene} />
      </g>
      <path
        d="M0 271Q96 244 182 293T351 290Q475 234 540 269V367H0Z"
        fill={scene.base}
      />
      <path
        d="M0 294Q94 257 162 295T344 307L540 252V365H0Z"
        fill={scene.sky}
        opacity=".56"
      />
      {snow ? (
        Array.from({ length: 34 }, (_, i) =>
          (i * 113) % 540 > 306 || i % 3 === 0 ? (
            <circle
              key={i}
              cx={(i * 113) % 540}
              cy={i % 3 === 0 ? 188 + ((i * 17) % 107) : (i * 37) % 157}
              r={1 + (i % 3)}
              opacity=".7"
              fill="white"
            />
          ) : null,
        )
      ) : (
        <path
          d="M374 51q9 0 12 6 3-9 12-10M343 32q8 1 10 6 4-7 10-8"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      <g transform="translate(0 104)">
        <Animal {...scene} />
      </g>
    </g>
  );
}
