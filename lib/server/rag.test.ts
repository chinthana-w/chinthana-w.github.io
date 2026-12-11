import { describe, expect, it } from "vitest";
import { clearRagCache, getOrBuildIndex, precomputedResumeChunks } from "./rag";

describe("retrieval cache", () => {
  it("embeds the corpus once for the same resume", async () => {
    clearRagCache();
    let calls = 0;
    const embed = async (texts: string[]) => {
      calls += 1;
      return texts.map(() => [1, 0, 0]);
    };
    const resume = "=== Work ===\nCadence";
    await getOrBuildIndex(resume, [], embed, "gemini-embedding-001");
    await getOrBuildIndex(resume, [], embed, "gemini-embedding-001");
    expect(calls).toBe(1);
  });

  it("ignores an empty precomputed file", () => {
    expect(precomputedResumeChunks("=== Work ===\nCadence", "gemini-embedding-001")).toBeNull();
  });
});
