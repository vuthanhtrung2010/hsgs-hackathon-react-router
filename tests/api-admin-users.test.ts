import { describe, expect, it } from "bun:test";
import { action } from "../app/routes/api.admin.users.$id.js";
import { loader } from "../app/routes/api.admin.users.js";

function update(id: string, body: object, method = "PUT") {
  return action({
    request: new Request("http://localhost/api/admin/users/" + id, {
      method,
      headers: { Cookie: "session=test", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    params: { id },
  } as Parameters<typeof action>[0]);
}

describe("workspace accounts", () => {
  it("lists accounts with the session and updates only the selected user's name and email", async () => {
    const original = globalThis.fetch;
    const calls: Request[] = [];
    try {
      globalThis.fetch = (async (input, init) => {
        calls.push(new Request(input, init));
        return Response.json({ success: true });
      }) as typeof fetch;
      const result = await loader({
        request: new Request("http://localhost/api/admin/users", {
          headers: { Cookie: "session=test" },
        }),
      });
      expect(result.headers.get("cache-control")).toContain("no-store");
      await update("other", {
        name: "  Sample  ",
        email: "test@example.org",
        id: "self",
        password: "ignored",
      });
      expect(
        calls.map((r) => [
          r.method,
          new URL(r.url).pathname,
          r.headers.get("Cookie"),
        ]),
      ).toEqual([
        ["GET", "/api/admin/users", "session=test"],
        ["PUT", "/api/admin/users/other", "session=test"],
      ]);
      expect(await calls[1].json()).toEqual({
        name: "Sample",
        email: "test@example.org",
      });
    } finally {
      globalThis.fetch = original;
    }
  });

  it("rejects invalid edits and unsupported operations", async () => {
    expect(
      (await update("x", { name: " ", email: "a@example.org" })).status,
    ).toBe(400);
    expect((await update("x", {}, "DELETE")).status).toBe(405);
  });
});
