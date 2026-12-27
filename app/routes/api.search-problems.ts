// This index only mirrors public exercises. Student and leaderboard data
// never enter it, and search queries stay in the browser.
export async function loader({ request }: { request: Request }) {
  const base =
    process.env.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL;
  try {
    const response = await fetch(new URL("/api/problems", base), {
      signal: request.signal,
    });
    if (response.ok)
      return Response.json(await response.json(), {
        headers: { "Cache-Control": "private, max-age=60" },
      });
  } catch {
    /* The palette can still offer navigation and local results. */
  }
  return Response.json([], { status: 503 });
}
