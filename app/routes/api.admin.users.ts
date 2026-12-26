export async function loader({ request }: { request: Request }) {
  const base =
    process.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:3001";
  try {
    const response = await fetch(new URL("/api/admin/users", base), {
      headers: { Cookie: request.headers.get("Cookie") || "" },
      signal: request.signal,
    });
    const data = await response.json();
    return Response.json(data, {
      status: response.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json(
      { success: false, error: "Unable to load workspace accounts." },
      { status: 502 },
    );
  }
}
