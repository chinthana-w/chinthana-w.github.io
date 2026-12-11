import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findViolations, outputRulesFor } from "./scan-client-bundle.mjs";

const keyRule = { name: "key pattern", re: /AIza[0-9A-Za-z_-]{20,}/ };
const nameRule = { name: "public gemini env", re: /NEXT_PUBLIC_GEMINI/ };
const widgetRule = { name: "chat widget", re: /Ask Sif/ };

describe("bundle scan", () => {
  let dir = "";
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = "";
  });

  it("passes a directory with ordinary script", () => {
    dir = mkdtempSync(join(tmpdir(), "scan-"));
    writeFileSync(join(dir, "app.js"), "console.log('portfolio');\n");
    expect(findViolations(dir, [keyRule, nameRule, widgetRule])).toEqual([]);
  });

  it("fails when a fake key is planted", () => {
    dir = mkdtempSync(join(tmpdir(), "scan-"));
    const planted = ["AI", "za", "Sy", "A".repeat(30)].join("");
    writeFileSync(join(dir, "chunk.js"), `const leaked = ${JSON.stringify(planted)};\n`);
    const hits = findViolations(dir, [keyRule]);
    expect(hits.length).toBe(1);
    expect(hits[0]).toContain("key pattern");
    expect(hits[0]).not.toContain(planted);
  });

  it("fails on a public gemini env reference", () => {
    dir = mkdtempSync(join(tmpdir(), "scan-"));
    const name = ["NEXT_PUBLIC", "GEMINI_API_KEY"].join("_");
    writeFileSync(join(dir, "widget.js"), `const name = ${JSON.stringify(name)};\n`);
    expect(findViolations(dir, [nameRule])).toHaveLength(1);
  });

  it("allows the widget label only when chat is compiled in", () => {
    dir = mkdtempSync(join(tmpdir(), "scan-"));
    writeFileSync(join(dir, "widget.js"), "Ask Sif\n");
    expect(findViolations(dir, outputRulesFor(false)).some((hit) => hit.includes("chat widget"))).toBe(true);
    expect(findViolations(dir, outputRulesFor(true)).some((hit) => hit.includes("chat widget"))).toBe(false);
  });
});
