import { format } from "date-fns";

export const defaultFilters = {
  query: "",
  course: "all",
  range: false,
  start: "",
  end: "",
};

interface FilterableSubmission {
  quizName: string;
  quizId: string;
  courseId: string;
  submittedAt: string;
}

export function filterSubmissions<T extends FilterableSubmission>(
  submissions: T[],
  { query, course, range, start, end }: typeof defaultFilters,
) {
  const search = query.trim().toLowerCase();
  const lastDay = range ? end : start;

  return submissions.filter((submission) => {
    if (course !== "all" && submission.courseId !== course) return false;
    if (
      search &&
      !submission.quizName.toLowerCase().includes(search) &&
      !submission.quizId.toLowerCase().includes(search)
    )
      return false;
    if (!start && !lastDay) return true;

    // Compare calendar days in the same local time zone as the Submitted column.
    const day = format(new Date(submission.submittedAt), "yyyy-MM-dd");
    return (!start || day >= start) && (!lastDay || day <= lastDay);
  });
}
