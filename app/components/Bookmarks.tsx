import { useMemo, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import BookmarkIcon from "@hugeicons/core-free-icons/Bookmark02Icon";
import type { Problem } from "~/lib/server-actions/problems";
import { problemKey } from "~/lib/quick-search";

const key = "hsgs.savedProblems";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(key, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(key, refresh);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function parse(raw: string | null): Set<string> {
  try {
    const list = JSON.parse(raw ?? "[]");
    return new Set(
      Array.isArray(list) ? list.filter((id) => typeof id === "string") : [],
    );
  } catch {
    return new Set();
  }
}
export function useBookmarks() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => parse(raw), [raw]);
}
export function Bookmark({
  problem,
  saved,
  onError,
}: {
  problem: Problem;
  saved: boolean;
  onError: (error: boolean) => void;
}) {
  const label = saved ? "Remove bookmark" : "Bookmark";
  function toggle() {
    const ids = parse(snapshot());
    const id = problemKey(problem);
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    try {
      localStorage.setItem(key, JSON.stringify([...ids]));
      window.dispatchEvent(new Event(key));
      onError(false);
    } catch {
      onError(true);
    }
  }
  return (
    <button
      type="button"
      aria-label={`${label} · ${problem.name}`}
      title={label}
      aria-pressed={saved}
      onClick={toggle}
      className="grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-primary aria-pressed:bg-secondary aria-pressed:text-primary"
    >
      <HugeiconsIcon
        icon={BookmarkIcon}
        size={19}
        fill={saved ? "currentColor" : "none"}
        className={saved ? "pop-in" : ""}
        aria-hidden
      />
    </button>
  );
}
