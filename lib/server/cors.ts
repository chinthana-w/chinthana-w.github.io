import { SITE_URL } from "../site";

const PRODUCTION_ORIGIN = new URL(SITE_URL).origin;

function isLocalDevOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    return (
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

/**
 * Browsers cannot spoof Origin. Non-browser clients can, so this is not the
 * abuse control. Rate limits and body caps are.
 * Localhost is allowed so `next dev` can call the endpoint. Preview hosts
 * are not. Set CHAT_EXTRA_ORIGINS only for a deliberate extra origin.
 */
export function isAllowedOrigin(origin: string | null): origin is string {
  if (!origin) return false;
  const value = origin.trim();
  if (value === PRODUCTION_ORIGIN) return true;
  if (isLocalDevOrigin(value)) return true;
  const extra = (process.env.CHAT_EXTRA_ORIGINS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return extra.includes(value);
}

export function corsHeaders(origin: string): Headers {
  const headers = new Headers();
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Vary", "Origin");
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Access-Control-Max-Age", "86400");
  return headers;
}
