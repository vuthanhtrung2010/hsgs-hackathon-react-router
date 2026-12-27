import { Link } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import User from "@hugeicons/core-free-icons/UserCircleIcon";
import ListTodo from "@hugeicons/core-free-icons/Task01Icon";
import History from "@hugeicons/core-free-icons/Clock01Icon";

type UserTab = "profile" | "unsolved" | "submissions";

interface UserProfileTabsProps {
  userId: string;
  activeTab: UserTab;
}

const tabs: {
  id: UserTab;
  label: string;
  path: (userId: string) => string;
  icon: typeof User;
}[] = [
  { id: "profile", label: "Profile", path: (id) => `/user/${id}`, icon: User },
  {
    id: "unsolved",
    label: "Unsolved exercises",
    path: (id) => `/user/${id}/unsolved`,
    icon: ListTodo,
  },
  {
    id: "submissions",
    label: "Submissions",
    path: (id) => `/user/${id}/submissions`,
    icon: History,
  },
];

export default function UserProfileTabs({
  userId,
  activeTab,
}: UserProfileTabsProps) {
  return (
    <nav
      aria-label="User profile sections"
      className="flex w-full items-stretch gap-1 rounded-2xl border bg-muted/60 p-1 sm:w-fit"
    >
      {tabs.map(({ id, label, path, icon: Icon }) => {
        const isActive = id === activeTab;
        return (
          <Link
            key={id}
            to={path(userId)}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex flex-1 sm:flex-auto flex-col sm:flex-row justify-center items-center gap-1.5 rounded-xl px-1 sm:px-4 py-2.5 text-[11px] min-[380px]:text-xs sm:text-sm font-semibold transition-colors ${
              isActive
                ? "bg-card text-primary shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
            }`}
          >
            <HugeiconsIcon
              icon={Icon}
              size={17}
              strokeWidth={2}
              className={isActive ? "pop-in" : ""}
              aria-hidden="true"
            />
            {id === "unsolved" ? (
              <span>
                Unsolved<span className="hidden sm:inline"> exercises</span>
              </span>
            ) : (
              <span>{label}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
