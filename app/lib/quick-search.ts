import type { Problem } from "./server-actions/problems";

export type RecentProfile = { id: string; name: string };
const recentKey = "hsgs.recentProfiles";

export function recentProfiles(): RecentProfile[] {
  try {
    const value = JSON.parse(sessionStorage.getItem(recentKey) ?? "[]");
    return Array.isArray(value)
      ? value
          .filter(
            (p) =>
              typeof p?.id === "string" &&
              /^[\w-]+$/.test(p.id) &&
              typeof p.name === "string",
          )
          .slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function rememberProfile(id: string, name: string) {
  try {
    sessionStorage.setItem(
      recentKey,
      JSON.stringify(
        [{ id, name }, ...recentProfiles().filter((p) => p.id !== id)].slice(
          0,
          5,
        ),
      ),
    );
  } catch {
    /* Storage is optional. */
  }
}

export function clearProfiles() {
  try {
    sessionStorage.removeItem(recentKey);
  } catch {
    /* Storage is disabled. */
  }
}

export function problemKey(p: Problem) {
  return JSON.stringify([String(p.course.courseId), String(p.problemId)]);
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
}

export function searchTerms(query: string) {
  const terms = normalize(query).split(/\s+/);
  return (...fields: string[]) => {
    const text = normalize(fields.join(" "));
    return terms.every((term) => text.includes(term));
  };
}

export function searchProblems(
  problems: Problem[],
  query: string,
  saved: Set<string>,
) {
  const matches = searchTerms(query);
  const bookmarks: Problem[] = [],
    results: Problem[] = [];
  for (const p of problems) {
    if (
      !/^https?:\/\//i.test(p.course.canvasUrl) ||
      !URL.canParse(p.course.canvasUrl) ||
      !matches(p.name, p.course.name, ...(p.type ?? []), String(p.problemId))
    )
      continue;
    if (saved.has(problemKey(p))) bookmarks.push(p);
    else if (query.trim() || results.length < 3) results.push(p);
  }
  return { bookmarks, results };
}
