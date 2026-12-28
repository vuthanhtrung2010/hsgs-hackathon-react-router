import { LogoSeason } from "./Seasons";
import QuickSearch from "./QuickSearch";
import { Link, NavLink } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import PinIcon from "@hugeicons/core-free-icons/PinIcon";
import BookOpen01Icon from "@hugeicons/core-free-icons/BookOpen01Icon";
import { usePinnedProfile } from "./ProfilePin";
import { ArrowUpRight, Github, Activity } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "~/components/ui/navigation-menu";
import { Button } from "~/components/ui/button";
import { ModeToggle } from "./ThemeToggle";
import { MobileSidebar } from "./MobileSidebar";
import { useAuth } from "./AuthProvider";

export function Navbar() {
  const pinned = usePinnedProfile();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card shadow-[0_2px_14px_#1c123006]">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-6 xl:gap-10">
          <div className="lg:hidden">
            <MobileSidebar />
          </div>
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4"
            aria-label="HSGS home"
          >
            <span className="relative grid size-10 place-items-center rounded-[14px] bg-linear-to-br from-[#9776fe] to-[#5835c8] text-white shadow-[0_3px_0_#47249d] motion-safe:transition-transform motion-safe:hover:-rotate-6">
              <HugeiconsIcon
                icon={BookOpen01Icon}
                size={21}
                strokeWidth={2}
                aria-hidden="true"
              />
              <LogoSeason />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              HSGS<span className="text-primary">.</span>
            </span>
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {[
              { to: "/", label: "Home" },
              { to: "/problems", label: "Problems" },
            ].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring ${isActive ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
                }
              >
                {label}
              </NavLink>
            ))}
            {user && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${isActive ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
                }
              >
                Workspace
              </NavLink>
            )}
            <NavigationMenu viewport={false}>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent text-muted-foreground">
                    About
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="w-72 space-y-1 p-2">
                      <li>
                        <NavigationMenuLink asChild>
                          <a
                            href="https://github.com/vuthanhtrung2010/hsgs-hackathon"
                            className="flex flex-row items-center gap-3 p-3"
                          >
                            <Github
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-medium">GitHub</span>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Explore the project and source code
                              </p>
                            </div>
                          </a>
                        </NavigationMenuLink>
                      </li>
                      <li>
                        <NavigationMenuLink asChild>
                          <a
                            href="https://status.trunghsgs.edu.vn"
                            className="flex flex-row items-center gap-3 p-3"
                          >
                            <Activity
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-medium">System status</span>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Service availability and uptime
                              </p>
                            </div>
                          </a>
                        </NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <QuickSearch pinned={pinned} />
          {pinned && (
            <Button
              asChild
              variant="ghost"
              className="hidden bg-secondary text-primary hover:bg-primary/15 md:inline-flex md:px-3"
            >
              <Link
                to={`/user/${pinned}`}
                aria-label="Pinned profile"
                title="Pinned profile"
              >
                <HugeiconsIcon
                  icon={PinIcon}
                  className="size-5"
                  strokeWidth={2}
                  aria-hidden
                />
                <span className="hidden md:inline">Pinned profile</span>
              </Link>
            </Button>
          )}
          <ModeToggle />
          <span
            className="mx-1 hidden h-5 w-px bg-border sm:block"
            aria-hidden="true"
          />
          {!user ? (
            <Button asChild>
              <Link to="/login">
                Log in{" "}
                <ArrowUpRight className="hidden sm:block" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <>
              <span
                className="hidden max-w-32 truncate text-sm font-medium 2xl:block"
                title={user.name || user.email}
              >
                {user.name || user.email}
              </span>
              <Button variant="outline" onClick={() => logout()}>
                Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
