import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { config, root } from "./config.mjs";

// Every test a spec names as `file.test.ts` > "title" (or `SomethingTest.php` > "title") exists,
// so a renamed or deleted test cannot leave an acceptance criterion pointing at nothing. A test
// not written yet is cited after "to write:" or without quotes, and is skipped.
// ponytail: a title counts as found when its text is anywhere in the file, not only in a test
// call, so a title kept only in a comment would pass; parse the calls if that ever happens.
const TEST_FILE = /(?:\.(?:test|spec)\.[cm]?[jt]sx?|Test\.php)$/;
const testFiles = config.testDirs.flatMap((dir) =>
  fs.existsSync(path.join(root, dir))
    ? fs
        .readdirSync(path.join(root, dir), { recursive: true, encoding: "utf8" })
        .filter((f) => TEST_FILE.test(f) && !f.includes("node_modules"))
        .map((f) => path.join(root, dir, f))
    : [],
);
const sourceOf = (name) => {
  const found = testFiles.filter((f) => path.basename(f) === name);
  if (found.length === 0) return undefined;
  return found
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n")
    .replace(/\\(["'`])/g, "$1");
};
const CITE = /`([\w./-]+(?:\.(?:test|spec)\.[cm]?[jt]sx?|Test\.php))`((?:\s*[>,]\s*"[^"]*")+)/g;

test("specs name only tests that exist", () => {
  const dir = path.join(root, "docs", "specs");
  const specs = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("_") && f !== "README.md")
    : [];
  const missing = [];
  let cited = 0;
  for (const spec of specs) {
    const text = fs.readFileSync(path.join(dir, spec), "utf8");
    for (const match of text.matchAll(CITE)) {
      const [, file = "", chain = ""] = match;
      if (text.slice(Math.max(0, match.index - 12), match.index).includes("to write")) continue;
      const source = sourceOf(path.basename(file));
      for (const [, title = ""] of chain.matchAll(/"([^"]*)"/g)) {
        cited++;
        if (!source) missing.push(`${spec}: ${file} (no such file)`);
        else if (!source.includes(title)) missing.push(`${spec}: ${file} > "${title}"`);
      }
    }
  }
  assert.ok(cited >= config.minSpecCitations, `${cited} test citations found, fewer than minSpecCitations`);
  assert.deepEqual(missing, []);
});
