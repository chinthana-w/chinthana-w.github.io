import { createHash } from "node:crypto";

/**
 * Split the resume on === Section === markers and append one chunk per repo.
 * Kept in plain JS so the Vercel build script and the request handler share it.
 */
export function buildChunks(resumeText, repos = []) {
  const chunks = [];
  const parts = String(resumeText).split(/(=== .+ ===)/);
  let currentSection = "Overview";
  let buffer = "";

  for (const part of parts) {
    const headerMatch = part.match(/^=== (.+) ===$/);
    if (headerMatch) {
      if (buffer.trim()) {
        chunks.push({
          id: currentSection,
          text: `[${currentSection}]\n${buffer.trim()}`,
        });
      }
      currentSection = headerMatch[1];
      buffer = "";
    } else {
      buffer += part;
    }
  }
  if (buffer.trim()) {
    chunks.push({
      id: currentSection,
      text: `[${currentSection}]\n${buffer.trim()}`,
    });
  }

  for (const repo of repos.filter((repo) => !repo.fork && repo.description)) {
    const lines = [
      `[GitHub Project: ${repo.name}]`,
      `Description: ${repo.description}`,
      repo.language ? `Language: ${repo.language}` : null,
      repo.topics?.length ? `Topics: ${repo.topics.slice(0, 6).join(", ")}` : null,
    ].filter(Boolean);
    chunks.push({ id: `repo:${repo.name}`, text: lines.join("\n") });
  }

  return chunks;
}

export function corpusHash(model, dimensions, chunks) {
  const hash = createHash("sha256");
  hash.update(model);
  hash.update("\0");
  hash.update(String(dimensions));
  for (const chunk of chunks) {
    hash.update("\0");
    hash.update(chunk.id);
    hash.update("\0");
    hash.update(chunk.text);
  }
  return hash.digest("hex");
}
