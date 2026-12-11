import { afterEach, describe, expect, it, vi } from "vitest";
import { enforceLimits, rateLimitConfig, resetRateLimiters } from "./limits";

describe("rate limits", () => {
  afterEach(() => {
    resetRateLimiters();
    vi.unstubAllGlobals();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.CHAT_IP_LIMIT;
    delete process.env.CHAT_DAILY_LIMIT;
  });

  it("uses the free-tier defaults", () => {
    expect(rateLimitConfig({})).toEqual({
      ipLimit: 4,
      ipWindowSeconds: 600,
      dailyLimit: 20,
    });
  });

  it("fails closed when Upstash is not configured", async () => {
    await expect(enforceLimits("203.0.113.1")).resolves.toBe("unavailable");
  });

  it("fails closed when Upstash cannot be reached", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "http://127.0.0.1:9";
    process.env.UPSTASH_REDIS_REST_TOKEN = "token";
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("down");
    }));
    await expect(enforceLimits("203.0.113.1")).resolves.toBe("unavailable");
  });
});
