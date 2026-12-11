import { chatModel, EMBED_DIMENSIONS, embedModel } from "./models.mjs";
import {
  LlmBusyError,
  LlmUnavailableError,
  type GenerateRequest,
  type LlmProvider,
} from "./provider";

type ErrorBody = {
  error?: { status?: string; message?: string };
};

function endpoint(model: string, method: string, apiKey: string): string {
  const url = new URL(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:${method}`,
  );
  url.searchParams.set("key", apiKey);
  if (method === "streamGenerateContent") url.searchParams.set("alt", "sse");
  return url.toString();
}

async function readErrorStatus(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as ErrorBody;
    return body.error?.status ?? "";
  } catch {
    return "";
  }
}

async function postJson(url: string, body: unknown): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new LlmUnavailableError();
  }
  if (res.ok) return res;
  // One attempt only. 429 and quota failures are "busy", not a server fault,
  // and a retry would spend more of the free-tier daily quota.
  if (res.status === 429 || res.status === 503) throw new LlmBusyError();
  const status = await readErrorStatus(res);
  if (status === "RESOURCE_EXHAUSTED" || status === "UNAVAILABLE") {
    throw new LlmBusyError();
  }
  throw new LlmUnavailableError();
}

export function normalizeEmbedding(values: number[]): number[] {
  let sum = 0;
  for (const value of values) sum += value * value;
  const magnitude = Math.sqrt(sum);
  if (magnitude === 0) return values;
  return values.map((value) => value / magnitude);
}

function vectorsFromBatch(payload: unknown, count: number): number[][] {
  const embeddings = (payload as { embeddings?: { values?: number[] }[] }).embeddings ?? [];
  return Array.from({ length: count }, (_, index) =>
    normalizeEmbedding(embeddings[index]?.values ?? []),
  );
}

async function* parseSse(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const text = textFromSseLine(line);
      if (text) yield text;
    }
  }
  const tail = textFromSseLine(buffer);
  if (tail) yield tail;
}

function textFromSseLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return "";
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === "[DONE]") return "";
  try {
    const data = JSON.parse(payload) as {
      error?: { status?: string };
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    if (data.error?.status === "RESOURCE_EXHAUSTED" || data.error?.status === "UNAVAILABLE") {
      throw new LlmBusyError();
    }
    if (data.error) throw new LlmUnavailableError();
    return data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  } catch (error) {
    if (error instanceof LlmBusyError || error instanceof LlmUnavailableError) throw error;
    return "";
  }
}

export function createGeminiProvider(apiKey: string): LlmProvider {
  const chat = chatModel();
  const embed = embedModel();

  return {
    name: "gemini",
    async embedDocuments(texts) {
      if (texts.length === 0) return [];
      const res = await postJson(endpoint(embed, "batchEmbedContents", apiKey), {
        requests: texts.map((text) => ({
          model: `models/${embed}`,
          content: { parts: [{ text }] },
          taskType: "RETRIEVAL_DOCUMENT",
          outputDimensionality: EMBED_DIMENSIONS,
        })),
      });
      return vectorsFromBatch(await res.json(), texts.length);
    },
    async embedQuery(text) {
      const res = await postJson(endpoint(embed, "embedContent", apiKey), {
        model: `models/${embed}`,
        content: { parts: [{ text }] },
        taskType: "RETRIEVAL_QUERY",
        outputDimensionality: EMBED_DIMENSIONS,
      });
      const data = (await res.json()) as { embedding?: { values?: number[] } };
      return normalizeEmbedding(data.embedding?.values ?? []);
    },
    async generate(request: GenerateRequest) {
      const res = await postJson(endpoint(chat, "streamGenerateContent", apiKey), {
        system_instruction: { parts: [{ text: request.systemPrompt }] },
        contents: [
          ...request.history.map((turn) => ({
            role: turn.role === "assistant" ? "model" : "user",
            parts: [{ text: turn.text }],
          })),
          { role: "user", parts: [{ text: request.message }] },
        ],
        generationConfig: { maxOutputTokens: 700, temperature: 0.5 },
      });
      if (!res.body) throw new LlmUnavailableError();
      return parseSse(res.body);
    },
  };
}
