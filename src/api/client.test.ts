import { api, ApiError, buildUrl, onSessionEnded, setCsrfToken } from "./client";

function respond(status: number, body: unknown) {
  return vi.fn().mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  setCsrfToken(null);
});

describe("buildUrl", () => {
  it("keeps the admin prefix and drops empty filters", () => {
    expect(buildUrl("/users", { q: "maria", role: "", status: null, page: 2, deleted: undefined })).toBe(
      "/api/v1/admin/users?q=maria&page=2",
    );
  });

  it("encodes values", () => {
    expect(buildUrl("/users", { q: "a&b=c" })).toBe("/api/v1/admin/users?q=a%26b%3Dc");
  });
});

describe("requests", () => {
  it("sends the CSRF token on changes only, and never follows redirects", async () => {
    const fetchMock = respond(200, {});
    vi.stubGlobal("fetch", fetchMock);
    setCsrfToken("token-123");

    await api.get("/users");
    await api.post("/users/1/suspend", { reason: "spam" });

    const [, getInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    const [, postInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect((getInit.headers as Record<string, string>)["X-CSRF-Token"]).toBeUndefined();
    expect((postInit.headers as Record<string, string>)["X-CSRF-Token"]).toBe("token-123");
    expect(postInit.credentials).toBe("same-origin");
    expect(postInit.redirect).toBe("error");
  });

  it("turns API errors into ApiError with the code", async () => {
    vi.stubGlobal("fetch", respond(409, { error: { code: "already_suspended", message: "Already" } }));
    await expect(api.post("/users/1/suspend")).rejects.toMatchObject({ status: 409, code: "already_suspended" });
  });

  it("tells the app when the session has ended", async () => {
    vi.stubGlobal("fetch", respond(401, { error: { code: "session_expired", message: "Expired" } }));
    const listener = vi.fn();
    const stop = onSessionEnded(listener);
    await expect(api.get("/dashboard")).rejects.toBeInstanceOf(ApiError);
    expect(listener).toHaveBeenCalledWith("session_expired");
    stop();
  });

  it("reports a network failure as network_error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(api.get("/dashboard")).rejects.toMatchObject({ code: "network_error" });
  });
});
