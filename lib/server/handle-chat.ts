import { corsHeaders, isAllowedOrigin } from "./cors";
import { createLlmProvider } from "./create-provider";
import { enforceLimits, type LimitDecision } from "./limits";
import { buildSystemPrompt } from "./prompt";
import { LlmBusyError, type ChatTurn, type GenerateRequest, type LlmProvider } from "./provider";
import { contextForMessage } from "./rag";

const MAX_BODY_CHARS = 16_000;
const MAX_MESSAGE_CHARS = 500;
const MAX_HISTORY = 6;
const MAX_HISTORY_CHARS = 1_000;
const MAX_OUTPUT_CHARS = 2_000;
const SENTINEL = "ESCALATE";

export type ChatDeps = {
  chatEnabled: () => boolean;
  limit: (ip: string) => Promise<LimitDecision>;
  contextFor: (message: string, provider: LlmProvider) => Promise<string>;
  createProvider: () => LlmProvider;
};

const defaultDeps: ChatDeps = {
  chatEnabled: () => process.env.CHAT_ENABLED === "true",
  limit: enforceLimits,
  contextFor: contextForMessage,
  createProvider: createLlmProvider,
};

export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

function json(status: number, body: unknown, origin: string | null): Response {
  const headers =
    origin && isAllowedOrigin(origin) ? corsHeaders(origin) : new Headers();
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

function parseHistory(value: unknown): ChatTurn[] | "invalid" {
  if (value == null) return [];
  if (!Array.isArray(value)) return "invalid";
  const turns: ChatTurn[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return "invalid";
    const record = item as { role?: unknown; text?: unknown };
    if (record.role !== "user" && record.role !== "assistant") continue;
    if (typeof record.text !== "string") return "invalid";
    if (record.text.length > MAX_HISTORY_CHARS) return "invalid";
    const text = record.text.trim();
    if (!text) continue;
    turns.push({ role: record.role, text });
  }
  return turns.slice(-MAX_HISTORY);
}

/**
 * Optional bot check: verify a Vercel BotID or Cloudflare Turnstile token
 * here, before the rate limiter, and return 403 on failure. Not enabled.
 */
export async function handleChat(req: Request, deps: ChatDeps = defaultDeps): Promise<Response> {
  const origin = req.headers.get("origin");
  if (!isAllowedOrigin(origin)) {
    return json(403, { error: "forbidden" }, null);
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return json(405, { error: "invalid" }, origin);
  }

  // Default off. Do not touch Upstash or the provider until this is "true".
  if (!deps.chatEnabled()) {
    return json(503, { error: "unavailable" }, origin);
  }

  let decision: LimitDecision;
  try {
    decision = await deps.limit(clientIp(req));
  } catch {
    return json(503, { error: "unavailable" }, origin);
  }
  if (decision === "limited") return json(429, { error: "busy" }, origin);
  if (decision !== "ok") return json(503, { error: "unavailable" }, origin);

  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS) return json(413, { error: "invalid" }, origin);

  let payload: { message?: unknown; history?: unknown };
  try {
    payload = JSON.parse(raw) as { message?: unknown; history?: unknown };
  } catch {
    return json(400, { error: "invalid" }, origin);
  }

  if (typeof payload.message !== "string") return json(400, { error: "invalid" }, origin);
  const message = payload.message.trim();
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return json(400, { error: "invalid" }, origin);
  }
  const history = parseHistory(payload.history);
  if (history === "invalid") return json(400, { error: "invalid" }, origin);

  let provider: LlmProvider;
  try {
    provider = deps.createProvider();
  } catch {
    return json(503, { error: "unavailable" }, origin);
  }

  let context = "";
  try {
    context = await deps.contextFor(message, provider);
  } catch (error) {
    if (error instanceof LlmBusyError) return json(429, { error: "busy" }, origin);
    return json(503, { error: "unavailable" }, origin);
  }

  const request: GenerateRequest = {
    systemPrompt: buildSystemPrompt(context),
    history,
    message,
  };

  let stream: AsyncIterable<string>;
  try {
    stream = await provider.generate(request);
  } catch (error) {
    if (error instanceof LlmBusyError) return json(429, { error: "busy" }, origin);
    return json(503, { error: "unavailable" }, origin);
  }

  const headers = corsHeaders(origin);
  headers.set("Content-Type", "text/event-stream; charset=utf-8");
  headers.set("Cache-Control", "no-cache, no-transform");
  return new Response(encodeStream(stream), { status: 200, headers });
}

function encodeStream(source: AsyncIterable<string>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const encode = (payload: unknown) =>
    encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);

  return new ReadableStream({
    async start(controller) {
      let pending = "";
      let streaming = false;
      let emitted = 0;
      const emit = (text: string) => {
        if (!text || emitted >= MAX_OUTPUT_CHARS) return;
        const slice = text.slice(0, MAX_OUTPUT_CHARS - emitted);
        emitted += slice.length;
        controller.enqueue(encode({ token: slice }));
      };
      try {
        for await (const delta of source) {
          if (emitted >= MAX_OUTPUT_CHARS) break;
          if (streaming) {
            emit(delta);
            continue;
          }
          pending += delta;
          const trimmed = pending.trim().toUpperCase();
          if (trimmed === SENTINEL || SENTINEL.startsWith(trimmed)) continue;
          emit(pending);
          streaming = true;
          pending = "";
        }
        if (!streaming) {
          if (pending.trim().toUpperCase() === SENTINEL) {
            controller.enqueue(encode({ escalate: true }));
          } else {
            emit(pending);
          }
        }
        controller.enqueue(encode({ done: true }));
      } catch (error) {
        const busy = error instanceof LlmBusyError;
        controller.enqueue(encode({ error: busy ? "busy" : "unavailable" }));
      } finally {
        controller.close();
      }
    },
  });
}
