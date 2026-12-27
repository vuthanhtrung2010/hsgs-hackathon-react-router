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
      className="flex flex-wrap items-center gap-1 border-b border-border"
    >
      {tabs.map(({ id, label, path, icon: Icon }) => {
        const isActive = id === activeTab;
        return (
          <Link
            key={id}
            to={path(userId)}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 border-b-2 px-1 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
              isActive
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
            }`}
          >
            <HugeiconsIcon
              icon={Icon}
              size={17}
              strokeWidth={2}
              className="hidden sm:block"
              aria-hidden="true"
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
