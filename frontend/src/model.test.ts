import { describe, it, expect, vi, afterEach } from "vitest";
import { minutes, distance, api } from "./model";
afterEach(() => vi.unstubAllGlobals());
describe("presentation", () => {
  it("formats walking estimates", () => {
    expect(minutes(0)).toBe("0 min");
    expect(minutes(61)).toBe("2 min");
  });
  it("formats distance", () => {
    expect(distance(999)).toBe("999 m");
    expect(distance(1500)).toBe("1.50 km");
  });
  it("exposes API error", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ error: "unknown origin" }), {
            status: 400,
          }),
        ),
    );
    await expect(api("routes", {})).rejects.toThrow("unknown origin");
  });
  it("returns server route data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ routes: [] }))),
    );
    expect(await api("routes", {})).toEqual({ routes: [] });
  });
});
