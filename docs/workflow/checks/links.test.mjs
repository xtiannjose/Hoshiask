import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { config, posix, root } from "./config.mjs";

// Every docs/ path written anywhere in the repository (docs, code comments, configs) exists, so
// moving or merging a doc cannot leave a dead pointer behind. A path counts when it starts with
// "docs/" on its own, not inside a web address or a longer path (node_modules/next/dist/docs/...).
const TEXT = /\.(md|mdx|ts|tsx|mts|mjs|cjs|js|json|ya?ml|css|php)$|^\.(gitignore|prettierignore|env\.example)$/;
const LOCKFILES = new Set(["package-lock.json", "composer.lock", "pnpm-lock.yaml", "yarn.lock"]);
const DOC_PATH = /(?<![\w./-])docs\/[\w./-]*[\w/]/g;
const skip = new Set(config.skipDirs);
const elsewhere = (file) =>
  Object.keys(config.linksSkip).some((known) => file === known || file.startsWith(`${known}/`));
const planned = (doc) =>
  Object.keys(config.notInRepo).some((known) => doc === known || doc.startsWith(`${known}/`));

function textFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) textFiles(full, out);
    else if (TEXT.test(entry.name) && !LOCKFILES.has(entry.name)) out.push(full);
  }
  return out;
}

test("every docs/ path named in the repository exists", () => {
  const missing = [];
  for (const file of textFiles(root)) {
    if (elsewhere(posix(path.relative(root, file)))) continue;
    for (const [match] of fs.readFileSync(file, "utf8").matchAll(DOC_PATH)) {
      const doc = match.replace(/\/$/, "");
      if (!planned(doc) && !fs.existsSync(path.join(root, doc)))
        missing.push(`${posix(path.relative(root, file))}: ${doc}`);
    }
  }
  assert.deepEqual(missing, [], "fix the path, or list a planned doc under notInRepo in the docs folder's workflow.json");
});
