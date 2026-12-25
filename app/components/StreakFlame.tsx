interface StreakFlameProps {
  active?: boolean;
  className?: string;
}

/**
 * Duolingo-style streak flame icon.
 * Renders warm orange/amber when active, and muted gray when inactive.
 */
export default function StreakFlame({
  active = true,
  className = "size-4 shrink-0",
}: StreakFlameProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12.6 2.3c.3-.3.8-.1.9.3.4 2.1 1.6 3.8 3.2 5.3 1.9 1.7 3.3 3.8 3.3 6.7 0 4.2-3.3 7.4-8 7.4s-8-3.2-8-7.4c0-2.4 1.1-4.5 2.7-6.1.3-.3.8-.2.9.2.2.8.6 1.5 1.1 2.1-.1-3.1 1.2-6 3.9-8.5Z"
        fill={active ? "#FF9600" : "currentColor"}
        className={active ? undefined : "text-muted-foreground/40"}
      />
      <path
        d="M12.2 10.6c.2-.3.7-.2.8.1.3 1.2 1 2.1 1.9 3 .9.9 1.5 1.9 1.5 3.3 0 2.3-1.9 4-4.4 4s-4.4-1.7-4.4-4c0-1.6.9-3 2.1-4.1.7-.6 1.6-1.4 2.5-2.3Z"
        fill={active ? "#FFC800" : "currentColor"}
        className={active ? undefined : "text-muted-foreground/25"}
      />
    </svg>
  );
}
