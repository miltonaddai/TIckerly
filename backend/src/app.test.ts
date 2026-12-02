import { describe, expect, it } from "vitest";
import { createApp } from "./app";

describe("api", () => {
  const app = createApp();

  it("serves app routes without any login", async () => {
    const alerts = await app.request("/api/alerts");
    expect(alerts.status).toBe(200);
    const movers = await app.request("/api/market/movers");
    const moversJson = (await movers.json()) as { data: unknown[] };
    expect(moversJson.data.length).toBeGreaterThan(0);
  });

  it("reads and updates the profile", async () => {
    const patch = await app.request("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName: "Sam" }),
    });
    expect(patch.status).toBe(200);

    const profile = await app.request("/api/profile");
    const profileJson = (await profile.json()) as { data: { firstName: string } };
    expect(profileJson.data.firstName).toBe("Sam");
  });

  it("rejects unknown profile fields", async () => {
    const response = await app.request("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ twoFactorEnabled: true }),
    });
    expect(response.status).toBe(400);
  });

  it("no longer exposes auth routes", async () => {
    for (const path of ["/api/auth/me", "/api/auth/login", "/api/auth/register"]) {
      expect((await app.request(path, { method: path.endsWith("me") ? "GET" : "POST" })).status).toBe(404);
    }
  });
});
