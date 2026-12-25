export type TopicMatchMode = "any" | "all";

export interface UnsolvedFilterState {
  query: string;
  course: string;
  topics: string[];
  topicMode: TopicMatchMode;
}

export const defaultUnsolvedFilters: UnsolvedFilterState = {
  query: "",
  course: "all",
  topics: [],
  topicMode: "any",
};

export interface FilterableUnsolvedExercise {
  quizName: string;
  quizId: string;
  courseId: string;
  types: string[];
}

export function matchesTopics(
  itemTopics: string[],
  selectedTopics: string[],
  mode: TopicMatchMode = "any",
) {
  if (selectedTopics.length === 0) return true;
  return mode === "all"
    ? selectedTopics.every((topic) => itemTopics.includes(topic))
    : selectedTopics.some((topic) => itemTopics.includes(topic));
}

export function filterUnsolvedExercises<T extends FilterableUnsolvedExercise>(
  exercises: T[],
  { query, course, topics, topicMode }: UnsolvedFilterState,
) {
  const search = query.trim().toLowerCase();

  return exercises.filter((exercise) => {
    if (course !== "all" && exercise.courseId !== course) return false;
    if (
      search &&
      !exercise.quizName.toLowerCase().includes(search) &&
      !exercise.quizId.toLowerCase().includes(search)
    ) {
      return false;
    }
    if (!matchesTopics(exercise.types, topics, topicMode)) {
      return false;
    }
    return true;
  });
}
