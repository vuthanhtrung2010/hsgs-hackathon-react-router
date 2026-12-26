import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Search, Users } from "lucide-react";
import { useAuth } from "~/components/AuthProvider";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "~/components/ui/dialog";

interface Account {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export function meta() {
  return [{ title: "User Management | HSGS" }];
}

export default function UserManagement() {
  const { user, refreshSession } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Account | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/admin/users", {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.users)) {
          throw new Error(data.error || "Unable to load workspace accounts.");
        }
        setAccounts(data.users);
      } catch (err) {
        if (!controller.signal.aborted)
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load workspace accounts.",
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [retry]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || saving) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = form.get("password");
    const oldPassword = form.get("oldPassword");
    if (!name || !email)
      return setSaveError("Enter a name and an email address.");
    if (password && !oldPassword)
      return setSaveError("Enter the current password to set a new one.");
    const self = editing.id === user?.id;
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch(
        self
          ? "/api/users/profile"
          : `/api/admin/users/${encodeURIComponent(editing.id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            ...(self && password ? { oldPassword, password } : {}),
          }),
        },
      );
      const data = await response.json();
      if (!response.ok || !data.success || data.user?.id !== editing.id) {
        throw new Error(
          data.error ||
            "Could not update this account. Refresh the list and try again.",
        );
      }
      setAccounts((current) =>
        current.map((account) =>
          account.id === editing.id ? data.user : account,
        ),
      );
      setNotice(`Updated ${data.user.name}.`);
      setEditing(null);
      if (self) await refreshSession();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not update this account.",
      );
    } finally {
      setSaving(false);
    }
  }

  const search = query.trim().toLowerCase();
  const visible = accounts.filter(
    (account) =>
      account.name.toLowerCase().includes(search) ||
      account.email.toLowerCase().includes(search),
  );
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          User Management
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage workspace sign-ins. Student records are synced separately from
          Canvas.
        </p>
      </header>
      {notice && (
        <p
          role="status"
          className="text-sm font-medium text-emerald-700 dark:text-emerald-400"
        >
          {notice}
        </p>
      )}
      <section
        aria-label="Workspace accounts"
        className="overflow-hidden rounded-2xl border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-4 sm:p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Users className="size-5 text-primary" aria-hidden />
            Accounts
            {!loading && !error && (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                {visible.length}
              </span>
            )}
          </h2>
          <div className="relative w-full sm:w-64">
            <Search
              aria-hidden
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Search by name or email"
              placeholder="Search by name or email"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="rounded-xl pl-9"
            />
          </div>
        </div>
        {loading ? (
          <p
            className="p-8 text-center text-sm text-muted-foreground"
            role="status"
          >
            Loading accounts…
          </p>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="mb-3 text-sm text-destructive" role="alert">
              {error}
            </p>
            <Button variant="outline" onClick={() => setRetry((n) => n + 1)}>
              Retry
            </Button>
          </div>
        ) : !visible.length ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            {search ? (
              <>
                No matching accounts.
                <Button variant="link" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              </>
            ) : (
              "No workspace accounts found."
            )}
          </div>
        ) : (
          <ul className="divide-y">
            {visible.map((account) => (
              <li
                key={account.id}
                className="flex items-center gap-3 p-4 sm:gap-4 sm:px-5"
              >
                <span
                  aria-hidden
                  className="hidden size-10 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary sm:grid"
                >
                  {account.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <h3 className="text-sm font-semibold">
                    {account.name}
                    {account.id === user?.id && (
                      <span className="ml-2 text-xs font-medium text-primary">
                        Signed in
                      </span>
                    )}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {account.email}
                  </p>
                </div>
                <span className="hidden text-xs text-muted-foreground lg:block">
                  Joined{" "}
                  {new Date(account.createdAt).toLocaleDateString("en-GB", {
                    dateStyle: "medium",
                  })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Edit ${account.name}`}
                  onClick={() => {
                    setEditing(account);
                    setSaveError("");
                    setNotice("");
                  }}
                >
                  <Pencil aria-hidden />
                  Edit
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open && !saving) setEditing(null);
        }}
      >
        <DialogContent
          showCloseButton={!saving}
          className="max-h-[90svh] overflow-auto rounded-2xl bg-card"
        >
          <DialogHeader>
            <DialogTitle>Edit account</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              The email address is used to sign in to the workspace.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form key={editing.id} onSubmit={save} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="account-name">Name</Label>
                <Input
                  id="account-name"
                  name="name"
                  defaultValue={editing.name}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account-email">Email</Label>
                <Input
                  id="account-email"
                  name="email"
                  type="email"
                  defaultValue={editing.email}
                  required
                />
              </div>
              {editing.id === user?.id && (
                <details className="space-y-3 text-sm">
                  <summary className="cursor-pointer font-medium text-primary">
                    Change password
                  </summary>
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current password</Label>
                    <Input
                      id="current-password"
                      name="oldPassword"
                      type="password"
                      autoComplete="current-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New password</Label>
                    <Input
                      id="new-password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                    />
                  </div>
                </details>
              )}
              {saveError && (
                <p className="text-sm text-destructive" role="alert">
                  {saveError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
