import type { Route } from "./+types/api.admin.users.$id";

export async function action({ request, params }: Route.ActionArgs) {
  if (request.method !== "PUT") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "PUT" },
    });
  }

  const body = await request.json().catch(() => null);
  if (
    !params.id ||
    params.id === "." ||
    params.id === ".." ||
    typeof body?.name !== "string" ||
    !body.name.trim() ||
    typeof body?.email !== "string" ||
    !body.email.trim()
  ) {
    return Response.json(
      { success: false, error: "An account, name and email are required." },
      { status: 400 },
    );
  }
  const base =
    process.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:3001";
  try {
    const response = await fetch(
      new URL(`/api/admin/users/${encodeURIComponent(params.id)}`, base),
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: request.headers.get("Cookie") || "",
        },
        body: JSON.stringify({
          name: body.name.trim(),
          email: body.email.trim(),
        }),
      },
    );
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch {
    return Response.json(
      { success: false, error: "Unable to update this account." },
      { status: 502 },
    );
  }
}
