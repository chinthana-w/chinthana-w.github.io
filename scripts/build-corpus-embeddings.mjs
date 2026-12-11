/**
 * Vercel build step. Pages never runs this.
 * With no GEMINI_API_KEY the file is left as-is and the handler embeds on
 * first use. With a key, resume chunk vectors are written into the bundle
 * so a cold start does not re-embed the corpus.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildChunks, corpusHash } from "../lib/server/chunks.mjs";
import { DEFAULT_EMBED_MODEL, EMBED_DIMENSIONS } from "../lib/server/models.mjs";

const outputPath = join(process.cwd(), "lib/server/corpus-embeddings.json");

function resumeText() {
  const source = readFileSync(join(process.cwd(), "app/lib/resume-text.ts"), "utf8");
  const match = source.match(/export const RESUME_TEXT = ("(?:\\.|[^"\\])*");/);
  if (!match) throw new Error("Resume text export was not found");
  return JSON.parse(match[1]);
}

function normalize(values) {
  let sum = 0;
  for (const value of values) sum += value * value;
  const magnitude = Math.sqrt(sum);
  if (magnitude === 0) return values;
  return values.map((value) => Number((value / magnitude).toFixed(6)));
}

const apiKey = process.env.GEMINI_API_KEY?.trim();
if (!apiKey) {
  console.log("No Gemini key in the build environment; leaving corpus embeddings empty.");
  process.exit(0);
}

const model = process.env.GEMINI_EMBED_MODEL?.trim() || DEFAULT_EMBED_MODEL;
const pieces = buildChunks(resumeText(), []);
const hash = corpusHash(model, EMBED_DIMENSIONS, pieces);
const current = JSON.parse(readFileSync(outputPath, "utf8"));
if (current.hash === hash && current.model === model && current.chunks?.length === pieces.length) {
  console.log("Corpus embeddings already match the resume.");
  process.exit(0);
}

const url = new URL(
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents`,
);
url.searchParams.set("key", apiKey);
const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    requests: pieces.map((piece) => ({
      model: `models/${model}`,
      content: { parts: [{ text: piece.text }] },
      taskType: "RETRIEVAL_DOCUMENT",
      outputDimensionality: EMBED_DIMENSIONS,
    })),
  }),
});

if (res.status === 429 || res.status === 503) {
  console.error("Embedding request was rate limited. Not retrying.");
  process.exit(1);
}
if (!res.ok) {
  console.error(`Embedding request failed (${res.status}).`);
  process.exit(1);
}

const data = await res.json();
const embeddings = data.embeddings ?? [];
const chunks = pieces.map((piece, index) => ({
  id: piece.id,
  text: piece.text,
  embedding: normalize(embeddings[index]?.values ?? []),
}));

writeFileSync(
  outputPath,
  JSON.stringify({ model, dimensions: EMBED_DIMENSIONS, hash, chunks }, null, 2) + "\n",
);
console.log(`Wrote ${chunks.length} corpus embeddings.`);
