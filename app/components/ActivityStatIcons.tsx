interface StatIconProps {
  className?: string;
}

/** Duolingo-style rounded green checkmark badge for completed quizzes. */
export function QuizzesIcon({ className = "size-6 shrink-0" }: StatIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="3" width="20" height="19" rx="6" fill="#46A302" />
      <rect x="2" y="2" width="20" height="18" rx="6" fill="#58CC02" />
      <path
        d="M7.5 11.4 10.6 14.5 16.7 8.4"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Duolingo-style sky-blue calendar icon for active days. */
export function ActiveDaysIcon({
  className = "size-6 shrink-0",
}: StatIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="4.5" width="19" height="17" rx="5" fill="#1899D6" />
      <rect x="2.5" y="3.5" width="19" height="16" rx="5" fill="#FFFFFF" />
      <path
        d="M2.5 8.5a5 5 0 0 1 5-5h9a5 5 0 0 1 5 5V9.5h-19V8.5Z"
        fill="#1CB0F6"
      />
      <rect x="6.5" y="1.8" width="2.8" height="4.4" rx="1.4" fill="#1899D6" />
      <rect x="14.7" y="1.8" width="2.8" height="4.4" rx="1.4" fill="#1899D6" />
      <circle cx="8" cy="13.5" r="1.4" fill="#1CB0F6" />
      <circle cx="12" cy="13.5" r="1.4" fill="#1CB0F6" />
      <circle cx="16" cy="13.5" r="1.4" fill="#58CC02" />
    </svg>
  );
}

/** Duolingo-style golden crown icon for highest streak. */
export function HighestStreakIcon({
  className = "size-6 shrink-0",
}: StatIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.2 17.5 2 8.2a.9.9 0 0 1 1.5-.8L8 11.1l3.3-5.6a.8.8 0 0 1 1.4 0l3.3 5.6 4.5-3.7a.9.9 0 0 1 1.5.8l-1.2 9.3a2.4 2.4 0 0 1-2.4 2H5.6a2.4 2.4 0 0 1-2.4-2Z"
        fill="#FFC800"
      />
      <path
        d="M4.2 18.2h15.6a2 2 0 0 1-1.4 1.3H5.6a2 2 0 0 1-1.4-1.3Z"
        fill="#FF9600"
      />
      <circle cx="12" cy="13.6" r="1.8" fill="#FFF3B0" />
      <circle cx="7.1" cy="14.6" r="1.2" fill="#FFF3B0" />
      <circle cx="16.9" cy="14.6" r="1.2" fill="#FFF3B0" />
    </svg>
  );
}

/** Duolingo-style red bullseye icon matching the peak day dot on the chart. */
export function PeakDayIcon({ className = "size-6 shrink-0" }: StatIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12.5" r="9.5" fill="#D93838" />
      <circle cx="12" cy="11.5" r="9.5" fill="#FF4B4B" />
      <circle cx="12" cy="11.5" r="6" fill="#FFFFFF" />
      <circle cx="12" cy="11.5" r="3" fill="#FF4B4B" />
    </svg>
  );
}
