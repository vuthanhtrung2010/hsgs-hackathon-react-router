import { Link } from "react-router";
import { User, ListTodo, History } from "lucide-react";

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
            <Icon className="hidden sm:block size-4" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
