import { GITHUB_USERNAME } from "@/app/lib/constants";
import { RESUME_TEXT } from "@/app/lib/resume-text";
import { buildChunks, corpusHash } from "./chunks.mjs";
import corpusFile from "./corpus-embeddings.json";
import { EMBED_DIMENSIONS, embedModel } from "./models.mjs";
import type { LlmProvider } from "./provider";

type StoredCorpus = {
  model: string;
  dimensions: number;
  hash: string;
  chunks: { id: string; text: string; embedding: number[] }[];
};

type RepoInfo = {
  name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  fork: boolean;
};

export type IndexedChunk = {
  id: string;
  text: string;
  embedding: number[];
};

const CORPUS = corpusFile as StoredCorpus;
const CACHE_TTL_MS = 60 * 60 * 1000;

let memory: { at: number; key: string; chunks: IndexedChunk[] } | null = null;

export function clearRagCache(): void {
  memory = null;
}

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function precomputedResumeChunks(
  resumeText: string,
  model = embedModel(),
): IndexedChunk[] | null {
  const pieces = buildChunks(resumeText, []);
  if (!CORPUS.hash || CORPUS.model !== model || CORPUS.dimensions !== EMBED_DIMENSIONS) {
    return null;
  }
  if (CORPUS.hash !== corpusHash(model, EMBED_DIMENSIONS, pieces)) return null;
  if (CORPUS.chunks.length !== pieces.length) return null;
  return CORPUS.chunks.map((chunk) => ({
    id: chunk.id,
    text: chunk.text,
    embedding: chunk.embedding ?? [],
  }));
}

async function loadRepos(): Promise<RepoInfo[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30&type=public`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "portfolio-chat",
        },
        signal: AbortSignal.timeout(8_000),
      },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as RepoInfo[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getOrBuildIndex(
  resumeText: string,
  repos: RepoInfo[],
  embedDocuments: (texts: string[]) => Promise<number[][]>,
  model = embedModel(),
): Promise<IndexedChunk[]> {
  const resumeChunks = buildChunks(resumeText, []);
  const repoChunks = buildChunks("", repos).filter((chunk) => chunk.id.startsWith("repo:"));
  const key = `${model}:${corpusHash(model, EMBED_DIMENSIONS, [...resumeChunks, ...repoChunks])}`;
  if (memory && memory.key === key && Date.now() - memory.at < CACHE_TTL_MS) {
    return memory.chunks;
  }

  const precomputed = precomputedResumeChunks(resumeText, model);
  const resumeIndexed: IndexedChunk[] = precomputed
    ? precomputed
    : await attachEmbeddings(resumeChunks, embedDocuments);
  const repoIndexed = await attachEmbeddings(repoChunks, embedDocuments);
  const chunks = [...resumeIndexed, ...repoIndexed];
  const hasVectors = chunks.some((chunk) => chunk.embedding.length > 0);
  if (hasVectors) memory = { at: Date.now(), key, chunks };
  return chunks;
}

async function attachEmbeddings(
  chunks: { id: string; text: string }[],
  embedDocuments: (texts: string[]) => Promise<number[][]>,
): Promise<IndexedChunk[]> {
  if (chunks.length === 0) return [];
  const vectors = await embedDocuments(chunks.map((chunk) => chunk.text));
  return chunks.map((chunk, index) => ({
    ...chunk,
    embedding: vectors[index] ?? [],
  }));
}

export function topChunks(queryEmbedding: number[], index: IndexedChunk[], topK = 5): string[] {
  const ranked = index
    .filter((chunk) => chunk.embedding.length > 0 && queryEmbedding.length > 0)
    .map((chunk) => ({ text: chunk.text, score: cosine(queryEmbedding, chunk.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((chunk) => chunk.text);
  if (ranked.length > 0) return ranked;
  return index.slice(0, topK).map((chunk) => chunk.text);
}

export async function contextForMessage(message: string, provider: LlmProvider): Promise<string> {
  const repos = await loadRepos();
  const index = await getOrBuildIndex(RESUME_TEXT, repos, (texts) => provider.embedDocuments(texts));
  const queryEmbedding = await provider.embedQuery(message);
  const pieces = topChunks(queryEmbedding, index);
  const context = pieces.join("\n\n---\n\n");
  return (context || RESUME_TEXT).slice(0, 8_000);
}
