import { AsciiSkeleton } from "ascii-reveal";
import { HugeiconsIcon } from "@hugeicons/react";
import UserCircleIcon from "@hugeicons/core-free-icons/UserCircleIcon";
import RankingIcon from "@hugeicons/core-free-icons/RankingIcon";
import BookOpenCheckIcon from "@hugeicons/core-free-icons/BookOpenCheckIcon";
import Task01Icon from "@hugeicons/core-free-icons/Task01Icon";
import { useEffect, useState } from "react";
import { useLocation, useNavigation } from "react-router";

const pages = {
  profile: ["Profile", UserCircleIcon],
  ranking: ["Leaderboard", RankingIcon],
  problems: ["Problem library", BookOpenCheckIcon],
  submissions: ["Submissions", Task01Icon],
  unsolved: ["Unsolved exercises", BookOpenCheckIcon],
} as const;

function screen(path: string) {
  if (path.startsWith("/ranking/")) return "ranking";
  if (path === "/problems") return "problems";
  if (path.startsWith("/user/")) {
    if (path.endsWith("/submissions")) return "submissions";
    if (path.endsWith("/unsolved")) return "unsolved";
    return "profile";
  }
}

export function usePendingScreen() {
  const navigation = useNavigation();
  const current = useLocation();
  const path =
    navigation.state === "loading" ? navigation.location.pathname : undefined;
  const page = path && path !== current.pathname ? screen(path) : undefined;
  // Fast navigations should never flash a placeholder.
  const [pending, setPending] = useState<string>();
  useEffect(() => {
    if (!page) return;
    const timer = setTimeout(() => setPending(path), 150);
    return () => {
      clearTimeout(timer);
      setPending(undefined);
    };
  }, [page, path]);
  return page && pending === path ? page : null;
}

export function NavigationSkeleton({ page }: { page: keyof typeof pages }) {
  const [label, icon] = pages[page];
  const profile = page === "profile";
  const ranking = page === "ranking";
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 top-18 z-40 overflow-hidden bg-background"
    >
      <span className="sr-only">Loading {label}</span>
      <div
        aria-hidden
        className={`mx-auto grid gap-5 px-4 py-7 text-primary sm:px-6 ${ranking ? "max-w-7xl" : "max-w-6xl"}`}
      >
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary">
            <HugeiconsIcon icon={icon} size={30} strokeWidth={1.8} />
          </span>
          <div className="flex-1">
            <h2 className="mb-1 text-xl font-bold text-foreground">{label}</h2>
            <AsciiSkeleton
              lines={1}
              widths={["min(100%, 14rem)"]}
              variant="scan"
            />
          </div>
        </div>
        {(profile || ranking || page === "problems") && (
          <div
            className={profile ? "grid gap-4 lg:grid-cols-[1.85fr_1fr]" : ""}
          >
            <div className="flex items-center gap-4 overflow-hidden rounded-3xl border border-primary/15 bg-linear-to-br from-primary/5 to-primary/10 p-5 sm:p-7">
              <div className="min-w-0 flex-1 space-y-6">
                <AsciiSkeleton lines={2} widths={["67%", "90%"]} />
                <AsciiSkeleton
                  rows={3}
                  width="55%"
                  height={40}
                  variant="braille"
                />
              </div>
              <AsciiSkeleton
                className="w-[40%]"
                variant="scan"
                rows={12}
                height={profile ? 170 : 135}
              />
            </div>
            {profile && (
              <div className="grid content-center gap-6 rounded-2xl border bg-card p-5">
                <AsciiSkeleton lines={1} widths={["50%"]} />
                <div className="flex justify-between">
                  {Array.from({ length: 7 }, (_, i) => (
                    <AsciiSkeleton
                      key={i}
                      circle
                      rows={2}
                      height={28}
                      width={28}
                      seed={i}
                      animate={false}
                    />
                  ))}
                </div>
                <AsciiSkeleton variant="scan" lines={1} widths={["70%"]} />
              </div>
            )}
          </div>
        )}
        <div className={ranking ? "grid gap-6 lg:grid-cols-[1fr_320px]" : ""}>
          <div className="min-w-0 rounded-2xl border bg-card p-5">
            <AsciiSkeleton lines={1} widths={["36%"]} />
            {profile ? (
              <div className="mt-6">
                <ChartSkeleton />
              </div>
            ) : (
              <div className="mt-5 divide-y">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="flex items-center gap-3 py-4">
                    <AsciiSkeleton
                      rows={2}
                      width={32}
                      height={32}
                      circle={ranking}
                      animate={false}
                    />
                    <AsciiSkeleton
                      className="min-w-0 flex-1"
                      lines={1}
                      widths={[`${65 - (i % 3) * 12}%`]}
                      seed={i}
                      animate={i < 4}
                    />
                    <AsciiSkeleton
                      variant="scan"
                      rows={2}
                      width="23%"
                      height={25}
                      animate={false}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
          {ranking && (
            <div className="rounded-2xl border bg-card p-5">
              <AsciiSkeleton lines={5} variant="braille" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div
      className="grid h-full w-full content-center gap-4 text-primary"
      role="status"
    >
      <span className="sr-only">Loading chart</span>
      <AsciiSkeleton variant="braille" rows={12} height={150} />
      <AsciiSkeleton variant="scan" lines={1} widths={["70%"]} />
    </div>
  );
}

export default function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="mx-auto w-full max-w-3xl p-6 text-primary">
      <span className="sr-only">{label}</span>
      <AsciiSkeleton lines={3} variant="braille" />
    </div>
  );
}
