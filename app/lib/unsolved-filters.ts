export interface UnsolvedFilterState {
  query: string;
  course: string;
  topics: string[];
}

export const defaultUnsolvedFilters: UnsolvedFilterState = {
  query: "",
  course: "all",
  topics: [],
};

export interface FilterableUnsolvedExercise {
  quizName: string;
  quizId: string;
  courseId: string;
  types: string[];
}

export function filterUnsolvedExercises<T extends FilterableUnsolvedExercise>(
  exercises: T[],
  { query, course, topics }: UnsolvedFilterState,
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
    if (
      topics.length > 0 &&
      !exercise.types.some((topic) => topics.includes(topic))
    ) {
      return false;
    }
    return true;
  });
}
