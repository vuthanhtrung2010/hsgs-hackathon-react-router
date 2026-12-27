import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { Button } from "./ui/button";

export default function CopyProfile({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    const url = new URL(
      "/user/" + encodeURIComponent(id),
      window.location.origin,
    ).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt("Copy profile link", url);
    }
  }
  return (
    <div className="relative shrink-0">
      <Button
        variant="ghost"
        className="text-muted-foreground hover:text-primary"
        size="icon"
        aria-label="Copy profile link"
        title="Copy profile link"
        onClick={copy}
      >
        {copied ? (
          <Check className="pop-in text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Link2 />
        )}
      </Button>
      <span role="status">
        {copied && (
          <span className="pop-in pointer-events-none fixed z-50 left-1/2 -translate-x-1/2 bottom-[calc(var(--mobile-nav-height)+1rem)] rounded-xl bg-foreground shadow-lg px-4 py-3 text-xs font-semibold whitespace-nowrap text-background">
            Link copied
          </span>
        )}
      </span>
    </div>
  );
}
