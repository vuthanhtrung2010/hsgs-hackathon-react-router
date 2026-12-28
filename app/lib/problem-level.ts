// Score difference in percentage points relative to each learner's other quizzes.
export function problemLevel(delta?: number | null) {
  if (delta == null || !Number.isFinite(delta)) return "Unrated";
  if (delta <= -5) return "Warm-up";
  if (delta >= 5) return "Challenge";
  return "Practice";
}

export function compareDifficulty(
  a: number | null | undefined,
  b: number | null | undefined,
  order: "asc" | "desc",
) {
  if (a == null || !Number.isFinite(a))
    return Number(b != null && Number.isFinite(b));
  if (b == null || !Number.isFinite(b)) return -1;
  return order === "asc" ? a - b : b - a;
}
