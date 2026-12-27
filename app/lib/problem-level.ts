import { DEFAULT_RATING_THRESHOLDS as thresholds } from "./rating";

export function problemLevel(rating: number) {
  if (rating === 0 || rating === 1500) return "Unrated";
  if (rating < thresholds.expertThreshold) return "Warm-up";
  if (rating < thresholds.masterThreshold) return "Practice";
  return "Challenge";
}
