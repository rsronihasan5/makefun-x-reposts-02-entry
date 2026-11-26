import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Entry for makefun-x-reposts-02: hand the house our four X posts.
// Each post quotes a different make.fun pool post and carries the
// play code; the house reads the counts itself. All this program
// does is copy POSTS.json into the grader's output directory.

const here = dirname(fileURLToPath(import.meta.url));
const sourceDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out");

const raw = readFileSync(join(sourceDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw);

if (!parsed || !Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must hold a non-empty posts list");
}
for (const url of parsed.posts) {
  if (
    typeof url !== "string" ||
    !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(url)
  ) {
    throw new Error(`Not an X post address: ${String(url)}`);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "POSTS.json"),
  JSON.stringify(parsed, null, 2) + "\n",
  "utf8",
);
console.log(`Wrote ${parsed.posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
