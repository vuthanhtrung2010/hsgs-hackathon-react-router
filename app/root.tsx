import { SeasonalDecor } from "./components/Seasons";
import NotFound from "./components/NotFound";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import "~/styles/rating.css";
import "~/styles/table.css";
import { Navbar } from "./components/Navbar";
import { NavigationSkeleton, usePendingScreen } from "./components/Loading";
import Footer from "./components/Footer";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider } from "./components/AuthProvider";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full scroll-pt-20">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="font-sans antialiased min-h-full bg-background text-foreground">
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="isolate flex flex-col min-h-screen pb-[var(--mobile-nav-height)]">
              <SeasonalDecor />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </ThemeProvider>
        </AuthProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const page = usePendingScreen();
  return (
    <>
      {page && <NavigationSkeleton page={page} />}
      <div className="page-content contents" inert={!!page}>
        <Outlet />
      </div>
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  if (isRouteErrorResponse(error)) {
    message = "Error";
    details = error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background text-foreground">
      <div className="max-w-lg w-full">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">{message}</h1>
          <p className="text-lg text-muted-foreground">{details}</p>
          {import.meta.env.DEV && stack && (
            <pre className="text-left text-sm bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-md p-3 overflow-auto">
              {stack}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
