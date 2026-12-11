/**
 * Defaults follow the Gemini API docs fetched 11 December 2026:
 * - https://ai.google.dev/gemini-api/docs/models
 *   gemini-2.5-flash is deprecated and reroutes to gemini-3.5-flash-lite.
 *   New projects should use Gemini 4 Hydrogen or 3.5 Flash-Lite.
 *   gemini-2.5-flash-lite is limited to projects that already used it.
 * - https://ai.google.dev/gemini-api/docs/pricing
 *   gemini-3.5-flash-lite and Gemini Embedding list Free tier input/output
 *   as "Free of charge".
 * - https://ai.google.dev/gemini-api/docs/embeddings
 *   gemini-embedding-001 still returns one vector per string and supports
 *   taskType. gemini-embedding-2 collapses multiple inputs into one vector,
 *   which is the wrong shape for per-chunk retrieval.
 * text-embedding-004 is not on the current models or embeddings pages.
 */
export const DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_EMBED_MODEL = "gemini-embedding-001";
export const EMBED_DIMENSIONS = 768;

export function chatModel() {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured || DEFAULT_CHAT_MODEL;
}

export function embedModel() {
  const configured = process.env.GEMINI_EMBED_MODEL?.trim();
  return configured || DEFAULT_EMBED_MODEL;
}
