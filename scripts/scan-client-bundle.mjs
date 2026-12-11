import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const TEXT_EXT = new Set([
  ".js",
  ".mjs",
  ".cjs",
  ".html",
  ".css",
  ".json",
  ".txt",
  ".map",
  ".ts",
  ".tsx",
  ".svg",
]);

export function findViolations(dir, rules) {
  const hits = [];
  walk(dir, rules, hits);
  return hits;
}

function walk(dir, rules, hits) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    const info = statSync(path);
    if (info.isDirectory()) {
      walk(path, rules, hits);
      continue;
    }
    if (name.endsWith(".test.ts") || name.endsWith(".test.mjs")) continue;
    const dot = name.lastIndexOf(".");
    if (dot === -1 || !TEXT_EXT.has(name.slice(dot))) continue;
    let text;
    try {
      text = readFileSync(path, "utf8");
    } catch {
      continue;
    }
    for (const rule of rules) {
      rule.re.lastIndex = 0;
      if (rule.re.test(text)) hits.push(`${relative(process.cwd(), path)}: ${rule.name}`);
    }
  }
}

const leakRules = [
  { name: "key pattern", re: /AIza[0-9A-Za-z_-]{20,}/ },
  { name: "public gemini env", re: /NEXT_PUBLIC_GEMINI/ },
  { name: "gemini endpoint", re: /generativelanguage/ },
  { name: "embedding model", re: /gemini-embedding/ },
  { name: "flash lite model", re: /gemini-3\.5-flash-lite/ },
  { name: "retired flash model", re: /gemini-2\.5-flash/ },
  { name: "retired embed model", re: /text-embedding-004/ },
];

const widgetRule = { name: "chat widget", re: /Ask Sif/ };

/** The button label is expected once chat is compiled in. Leak rules always apply. */
export function outputRulesFor(chatEnabled) {
  return chatEnabled ? leakRules : [...leakRules, widgetRule];
}

const sourceRules = [
  { name: "key pattern", re: /AIza[0-9A-Za-z_-]{20,}/ },
  { name: "public gemini env", re: /NEXT_PUBLIC_GEMINI/ },
];

function runCli() {
  const chatEnabled = process.env.NEXT_PUBLIC_CHAT_ENABLED === "true";
  const outputRules = outputRulesFor(chatEnabled);
  const hits = [];
  for (const dir of ["out", ".next/static"]) {
    if (!existsSync(dir)) {
      console.error(`Missing build output: ${dir}`);
      process.exit(1);
    }
    hits.push(...findViolations(dir, outputRules));
  }
  for (const dir of ["app", "api", "lib"]) {
    hits.push(...findViolations(dir, sourceRules));
  }
  if (hits.length > 0) {
    console.error("Client bundle scan failed:");
    for (const hit of hits) console.error(`  ${hit}`);
    process.exit(1);
  }
  console.log("Client bundle scan passed.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli();
}
