import { useMemo, useState, type CSSProperties } from "react";
import { Check, LockKeyhole, Palette, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  buildDailyActivity,
  type ActivitySubmission,
} from "~/lib/daily-activity";
import {
  themes,
  unlockedThemes,
  type ProfileTheme,
} from "~/lib/profile-themes";
import ProfileLandscape from "./ProfileLandscape";

export function useProfileTheme(
  submissions: ActivitySubmission[],
  scope: string,
) {
  const stats = useMemo(
    () => buildDailyActivity(submissions, "all"),
    [submissions],
  );
  const unlocked = unlockedThemes(stats);
  const [choice, setChoice] = useState<{
    scope: string;
    theme: ProfileTheme;
  }>();
  const automatic = unlocked.at(-1)!;
  const theme =
    choice?.scope === scope && unlocked.includes(choice.theme)
      ? choice.theme
      : automatic;
  const style = {
    "--profile-accent": theme.accent,
    "--profile-light": theme.light,
  } as CSSProperties;
  return {
    theme,
    style,
    unlocked,
    stats,
    automatic,
    select: (theme?: ProfileTheme) =>
      setChoice(theme ? { scope, theme } : undefined),
  };
}

export function ProfileThemes({
  profile,
}: {
  profile: ReturnType<typeof useProfileTheme>;
}) {
  const [open, setOpen] = useState(false);
  const { theme, select, unlocked, stats, automatic } = profile;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-black/35"
        aria-label={`Profile themes, current theme ${theme.name}`}
      >
        <Palette aria-hidden className="size-4" />
        {theme.name}
        <ChevronDown className="size-3.5" aria-hidden />
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl p-4 sm:max-w-2xl sm:p-6">
        <DialogTitle>Profile themes</DialogTitle>
        <DialogDescription>
          {unlocked.length} of {themes.length} unlocked in this course. Try a
          theme for this visit.
        </DialogDescription>
        <div className="flex flex-wrap justify-center gap-3">
          {themes.map((item) => {
            const available = unlocked.includes(item);
            return (
              <button
                key={item.id}
                disabled={!available}
                aria-pressed={theme === item}
                onClick={() => {
                  select(item);
                  setOpen(false);
                }}
                className="w-[calc(50%-6px)] sm:w-[calc(25%-9px)] overflow-hidden rounded-2xl border bg-card text-left enabled:hover:border-primary aria-pressed:ring-2 aria-pressed:ring-primary"
              >
                <div className="relative aspect-[2/1] overflow-hidden">
                  <ProfileLandscape theme={item} />
                  {!available && (
                    <span className="absolute inset-0 grid place-items-center bg-black/35">
                      <LockKeyhole className="size-6 text-white" />
                    </span>
                  )}
                  {theme === item && (
                    <Check
                      className="absolute left-2 top-2 size-5 rounded-full bg-white p-1 text-primary"
                      strokeWidth={4}
                    />
                  )}
                </div>
                <span className="block p-2 text-xs font-bold sm:p-3 sm:text-sm">
                  {item.name}
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    {available
                      ? item.label
                      : `${stats[item.metric]} / ${item.label}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <button
          className="rounded-xl bg-secondary p-3 text-sm font-semibold text-secondary-foreground"
          onClick={() => {
            select();
            setOpen(false);
          }}
        >
          Use automatic theme · {automatic.name}
        </button>
      </DialogContent>
    </Dialog>
  );
}
