import { useState, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import PinIcon from "@hugeicons/core-free-icons/PinIcon";
import PinOffIcon from "@hugeicons/core-free-icons/PinOffIcon";
import { Button } from "./ui/button";

const key = "hsgs.pinnedProfile";
function readPin() {
  try {
    const id = localStorage.getItem(key);
    return id && /^[a-zA-Z0-9_-]+$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(key, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(key, refresh);
  };
}

export function usePinnedProfile() {
  return useSyncExternalStore(subscribe, readPin, () => null);
}

export function ProfilePin({ userId }: { userId: string }) {
  const pinned = usePinnedProfile();
  const active = pinned === userId;
  const [failed, setFailed] = useState(false);
  const label = active
    ? "Unpin profile"
    : pinned
      ? "Replace pin"
      : "Pin profile";
  function toggle() {
    try {
      if (active) localStorage.removeItem(key);
      else localStorage.setItem(key, userId);
      window.dispatchEvent(new Event(key));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        onClick={toggle}
        aria-pressed={active}
        aria-label={label}
        title={
          active
            ? "Remove this browser’s profile shortcut"
            : "Save one profile shortcut in this browser"
        }
        className={
          active
            ? "border-primary/20 bg-primary/10 font-semibold text-primary"
            : "font-semibold"
        }
      >
        <HugeiconsIcon
          key={label}
          className={active ? "pop-in" : ""}
          icon={active ? PinOffIcon : PinIcon}
          size={18}
          strokeWidth={2}
          aria-hidden
        />
        <span className="max-[365px]:hidden">{label}</span>
        <span className="min-[366px]:hidden">
          {active ? "Unpin" : pinned ? "Replace" : "Pin"}
        </span>
      </Button>
      {failed && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-destructive">
          Allow browser storage to use profile pins.
        </p>
      )}
    </div>
  );
}
