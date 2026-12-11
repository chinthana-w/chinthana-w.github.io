import { createGeminiProvider } from "./gemini";
import type { LlmProvider } from "./provider";

/**
 * Gemini is the only implementation. A different provider is a new
 * createX function plus a branch here; the route does not import a vendor SDK.
 */
export function createLlmProvider(): LlmProvider {
  const selected = (process.env.LLM_PROVIDER ?? "gemini").trim().toLowerCase();
  if (selected !== "gemini") {
    throw new Error("Unsupported LLM provider");
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("LLM provider is not configured");
  return createGeminiProvider(apiKey);
}
