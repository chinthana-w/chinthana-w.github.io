import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Defaults sit far below every numeric free-tier RPM/RPD published on
 * https://ai.google.dev/gemini-api/docs/rate-limits (fetched 11 December 2026).
 * That page does not publish RPM/RPD for gemini-3.5-flash-lite or
 * gemini-embedding-001. It says those limits are per project, shown in
 * AI Studio, and not guaranteed. The smallest free-tier RPD it does publish
 * for a text model is Gemini Transcribe 1 at 300 RPD and 30 RPM.
 * 4 requests / 10 minutes / IP and 20 chats / rolling day stay under that.
 * Each accepted chat still spends about two Google calls (query embed +
 * generation) unless the corpus file already has vectors.
 * Google's own RPD resets at midnight Pacific. This daily window is a
 * rolling 24 hours in Upstash, so it can trip earlier on purpose.
 */
export const DEFAULT_IP_LIMIT = 4;
export const DEFAULT_IP_WINDOW_SECONDS = 600;
export const DEFAULT_DAILY_LIMIT = 20;

export type LimitDecision = "ok" | "limited" | "unavailable";

export type RateLimitConfig = {
  ipLimit: number;
  ipWindowSeconds: number;
  dailyLimit: number;
};

function positiveInt(raw: string | undefined, fallback: number): number {
  if (!raw?.trim()) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) return fallback;
  return value;
}

export function rateLimitConfig(
  env: NodeJS.ProcessEnv = process.env,
): RateLimitConfig {
  return {
    ipLimit: positiveInt(env.CHAT_IP_LIMIT, DEFAULT_IP_LIMIT),
    ipWindowSeconds: positiveInt(env.CHAT_IP_WINDOW_SECONDS, DEFAULT_IP_WINDOW_SECONDS),
    dailyLimit: positiveInt(env.CHAT_DAILY_LIMIT, DEFAULT_DAILY_LIMIT),
  };
}

type Limiters = {
  perIp: Ratelimit;
  daily: Ratelimit;
};

let cached: Limiters | null = null;
let cachedKey = "";

export function resetRateLimiters(): void {
  cached = null;
  cachedKey = "";
}

function getLimiters(): Limiters {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) throw new Error("Upstash is not configured");
  const config = rateLimitConfig();
  const key = `${url}\0${config.ipLimit}\0${config.ipWindowSeconds}\0${config.dailyLimit}`;
  if (cached && cachedKey === key) return cached;
  const redis = new Redis({ url, token });
  cached = {
    perIp: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(config.ipLimit, `${config.ipWindowSeconds} s`),
      prefix: "chat:ip",
      analytics: false,
    }),
    daily: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(config.dailyLimit, "1 d"),
      prefix: "chat:day",
      analytics: false,
    }),
  };
  cachedKey = key;
  return cached;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Missing config, timeouts, and Upstash errors fail closed. */
export async function enforceLimits(ip: string): Promise<LimitDecision> {
  try {
    const { perIp, daily } = getLimiters();
    const ipResult = await withTimeout(perIp.limit(ip), 4_000);
    if (!ipResult.success) return "limited";
    const dayResult = await withTimeout(daily.limit("all"), 4_000);
    if (!dayResult.success) return "limited";
    return "ok";
  } catch {
    return "unavailable";
  }
}
