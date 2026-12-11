import { afterEach, describe, expect, it, vi } from "vitest";
import { createGeminiProvider } from "./gemini";
import { LlmBusyError } from "./provider";

describe("gemini provider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.GEMINI_MODEL;
    delete process.env.GEMINI_EMBED_MODEL;
  });

  it("does not call the network when constructed", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    createGeminiProvider("test-key");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("treats HTTP 429 as busy and does not retry", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    const provider = createGeminiProvider("test-key");
    await expect(provider.generate({
      systemPrompt: "fixed",
      history: [],
      message: "hi",
    })).rejects.toBeInstanceOf(LlmBusyError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain("gemini-3.5-flash-lite:streamGenerateContent");
    expect(url).toContain("alt=sse");
    expect(url).not.toMatch(/AIza/);
  });

  it("streams text from an SSE body once", async () => {
    const sse = [
      'data: {"candidates":[{"content":{"parts":[{"text":"Hello"}]}}]}',
      "",
      'data: {"candidates":[{"content":{"parts":[{"text":" there"}]}}]}',
      "",
    ].join("\n");
    const fetchMock = vi.fn(async () => new Response(sse, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const provider = createGeminiProvider("test-key");
    const chunks: string[] = [];
    for await (const chunk of await provider.generate({
      systemPrompt: "fixed",
      history: [],
      message: "hi",
    })) {
      chunks.push(chunk);
    }
    expect(chunks.join("")).toBe("Hello there");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
