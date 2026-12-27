import { useEffect, useMemo, useState, useRef } from "react";
import {
  NavLink,
  useNavigate,
  useLocation,
  useRouteLoaderData,
} from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import Search from "@hugeicons/core-free-icons/Search01Icon";
import Home from "@hugeicons/core-free-icons/Home01Icon";
import Library from "@hugeicons/core-free-icons/LibraryIcon";
import Pin from "@hugeicons/core-free-icons/PinIcon";
import Book from "@hugeicons/core-free-icons/BookOpen01Icon";
import Bookmark from "@hugeicons/core-free-icons/Bookmark02Icon";
import {
  ArrowUpRight,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  Command,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandInput,
  CommandEmpty,
} from "./ui/command";
import { useBookmarks } from "./Bookmarks";
import {
  clearProfiles,
  recentProfiles,
  searchProblems,
  searchTerms,
  problemKey,
} from "~/lib/quick-search";
import type { Problem } from "~/lib/server-actions/problems";
import Mascot from "./Mascot";

const pages = [
  { name: "Home", to: "/", icon: Home },
  { name: "Problem library", to: "/problems", icon: Library },
];
const row =
  "min-h-12 cursor-pointer gap-3 rounded-xl px-3 py-2 data-[selected=true]:bg-primary/10 data-[selected=true]:text-primary";

function SearchResults({
  pinned,
  close,
}: {
  pinned: string | null;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState(recentProfiles);
  const saved = useBookmarks();
  const library = useRouteLoaderData("routes/problems") as
    | { problems: Problem[] }
    | undefined;
  const [problems, setProblems] = useState<Problem[] | undefined>(
    library?.problems,
  );
  const [offline, setOffline] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (problems) return;
    const controller = new AbortController();
    fetch("/api/search-problems", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error();
        setProblems(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setOffline(true);
      });
    return () => controller.abort();
  }, [problems]);
  const { bookmarks, results } = useMemo(
    () => searchProblems(problems ?? [], query, saved),
    [problems, query, saved],
  );
  const matches = searchTerms(query);
  const pinnedName = recent.find((p) => p.id === pinned)?.name;
  const shortcuts = pinned
    ? [{ name: "Pinned profile", to: `/user/${pinned}`, icon: Pin }, ...pages]
    : pages;
  const links = shortcuts.filter((item) =>
    matches(
      item.name,
      item.icon === Pin ? (pinnedName ?? "") : "",
      item.icon === Pin ? (pinned ?? "") : "",
    ),
  );
  const profiles = recent.filter(
    (p) => p.id !== pinned && matches(p.name, p.id),
  );
  const [limit, setLimit] = useState(30);
  const go = (to: string) => {
    close();
    navigate(to);
  };
  function exercise(p: Problem) {
    const key = problemKey(p);
    const marked = saved.has(key);
    return (
      <CommandItem
        className={row}
        key={key}
        value={key}
        onSelect={() => {
          window.open(p.course.canvasUrl, "_blank", "noopener,noreferrer");
          close();
        }}
      >
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-xl ${marked ? "bg-amber-400/15 text-amber-600 dark:text-amber-300" : "bg-secondary text-primary"}`}
        >
          <HugeiconsIcon
            icon={marked ? Bookmark : Book}
            className="size-5 text-current"
            aria-hidden
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{p.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {[p.course.name, ...(p.type ?? [])].join(" · ")}
          </span>
        </span>
        <ArrowUpRight aria-hidden />
        <span className="sr-only">Open in Canvas</span>
      </CommandItem>
    );
  }
  return (
    <Command
      shouldFilter={false}
      label="Search HSGS"
      className="rounded-2xl **:data-[slot=command-input-wrapper]:h-16 **:data-[slot=command-input-wrapper]:px-5 **:data-[slot=command-input-wrapper]:pr-12"
    >
      <CommandInput
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          setLimit(30);
        }}
        placeholder="Search problems, topics, profiles…"
        className="text-base"
      />
      <CommandList className="max-h-[min(54dvh,26rem,calc(88dvh-8rem))] p-2">
        <CommandEmpty>
          {!problems && !offline ? (
            "Searching…"
          ) : (
            <>
              <Mascot place={2} className="relative mx-auto mb-2 w-16" />
              <p className="font-semibold">No matches found</p>
              <p className="text-xs text-muted-foreground">
                Try a topic or a recently visited profile.
              </p>
            </>
          )}
        </CommandEmpty>
        {links.length > 0 && (
          <CommandGroup heading="Quick links">
            {links.map((item) => (
              <CommandItem
                className={row}
                key={item.to}
                value={item.to}
                onSelect={() => go(item.to)}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                  <HugeiconsIcon
                    icon={item.icon}
                    className="size-5 text-current"
                    aria-hidden
                  />
                </span>
                <span className="font-semibold">{item.name}</span>
                {item.icon === Pin && (
                  <span className="truncate text-xs text-muted-foreground">
                    {pinnedName}
                  </span>
                )}
                <CornerDownLeft aria-hidden className="ml-auto" />
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {profiles.length > 0 && (
          <CommandGroup heading="Recent profiles">
            {profiles.map((p) => (
              <CommandItem
                className={row}
                value={"profile-" + p.id}
                key={p.id}
                onSelect={() => go(`/user/${p.id}`)}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-400/15 font-extrabold text-sky-700 dark:text-sky-300">
                  {p.name.slice(0, 1)}
                </span>
                <span className="truncate font-semibold">{p.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {p.id}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {bookmarks.length > 0 && (
          <CommandGroup heading="Saved problems">
            {bookmarks.map(exercise)}
          </CommandGroup>
        )}
        {results.length > 0 && (
          <CommandGroup heading={query.trim() ? "Problems" : "Try a problem"}>
            {results.slice(0, limit).map(exercise)}
            {results.length > limit && (
              <CommandItem
                value="more"
                className={row}
                onSelect={() => setLimit((n) => n + 30)}
              >
                Show more problems ({results.length - limit} left)
              </CommandItem>
            )}
          </CommandGroup>
        )}
      </CommandList>
      {offline && (
        <p role="status" className="px-5 pb-3 text-sm text-muted-foreground">
          Problems are temporarily unavailable.
        </p>
      )}
      <div className="flex items-center justify-between gap-2 border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground">
        <span className="hidden items-center gap-1 sm:flex">
          <ArrowUp size={13} />
          <ArrowDown size={13} /> Move{" "}
          <CornerDownLeft size={13} className="ml-3" /> Open
        </span>
        <span className="sm:hidden">Search HSGS</span>
        {recent.length > 0 && (
          <button
            className="font-medium hover:text-primary"
            onClick={() => {
              clearProfiles();
              setRecent([]);
            }}
          >
            Clear recent profiles
          </button>
        )}
      </div>
    </Command>
  );
}

export default function QuickSearch({ pinned }: { pinned: string | null }) {
  const mobile = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(false);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    function key(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        !event.altKey &&
        !event.isComposing
      ) {
        event.preventDefault();
        if (
          !event.repeat &&
          !document.querySelector('[role="dialog"]:not([data-search])')
        )
          setOpen((v) => !v);
      }
    }
    function scroll() {
      setScrolled(window.scrollY > 600);
    }
    scroll();
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const mobileLink =
    "flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-semibold text-muted-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-primary";
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          aria-label="Search HSGS"
          aria-keyshortcuts="Control+K Meta+K"
          className="hidden h-10 items-center justify-center gap-2 rounded-xl border bg-muted/60 px-3 text-sm text-muted-foreground hover:border-primary/40 hover:bg-secondary hover:text-primary md:flex xl:w-56 xl:justify-start"
        >
          <HugeiconsIcon icon={Search} size={18} strokeWidth={2} aria-hidden />
          <span className="hidden xl:inline">Search</span>
          <kbd className="ml-auto hidden rounded-md border bg-card px-1.5 py-0.5 text-xs font-medium xl:block">
            {mac ? "⌘ K" : "Ctrl K"}
          </kbd>
        </DialogTrigger>
        <DialogContent
          onCloseAutoFocus={(event) => {
            if (mobile.current?.offsetWidth) {
              event.preventDefault();
              mobile.current.focus({ preventScroll: true });
            }
          }}
          data-search=""
          className="top-[10dvh] block translate-y-0 overflow-hidden rounded-2xl p-0 shadow-2xl sm:max-w-xl [&>button]:top-5 [&>button]:right-5"
        >
          <DialogTitle className="sr-only">Search HSGS</DialogTitle>
          <DialogDescription className="sr-only">
            Find problems, pages and recent profiles.
          </DialogDescription>
          <SearchResults pinned={pinned} close={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
      <nav
        aria-label="Mobile shortcuts"
        className="fixed inset-x-0 bottom-0 h-[var(--mobile-nav-height)] flex gap-1 border-t bg-card px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.375rem)] shadow-[0_-6px_22px_#160c4408] md:hidden"
      >
        {pages.map((item) => (
          <NavLink key={item.to} to={item.to} end className={mobileLink}>
            <HugeiconsIcon icon={item.icon} size={21} strokeWidth={2} />
            {item.name === "Home" ? "Home" : "Problems"}
          </NavLink>
        ))}
        <button
          ref={mobile}
          className={mobileLink}
          aria-label="Search HSGS"
          onClick={() => setOpen(true)}
        >
          <HugeiconsIcon icon={Search} size={21} strokeWidth={2} />
          Search
        </button>
        {pinned && (
          <NavLink
            to={`/user/${pinned}`}
            aria-label="Pinned profile"
            className={mobileLink}
          >
            <HugeiconsIcon icon={Pin} size={21} strokeWidth={2} />
            Pinned
          </NavLink>
        )}
      </nav>
      {scrolled && !pathname.startsWith("/ranking/") && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => {
            window.scrollTo({
              top: 0,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            });
            document
              .querySelector<HTMLElement>('[aria-label="HSGS home"]')
              ?.focus({ preventScroll: true });
          }}
          className="pop-in fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-3 grid size-10 place-items-center rounded-full border bg-card text-primary shadow-md hover:bg-secondary md:bottom-5 md:right-5"
        >
          <ArrowUpToLine size={18} />
        </button>
      )}
    </>
  );
}
