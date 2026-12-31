import { ListChecks } from "lucide-react";

export default function QuestionCount({ count }: { count?: number | null }) {
  if (count == null || !Number.isInteger(count) || count < 0) return null;

  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium tabular-nums text-muted-foreground">
      <ListChecks className="size-3.5 text-primary" aria-hidden />
      {count} {count === 1 ? "question" : "questions"}
    </span>
  );
}
