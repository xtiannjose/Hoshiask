import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { config, posix, root } from "./config.mjs";

// Every path written anywhere in the repository (docs, code comments, configs) under one of the
// pathRoots exists, so moving or merging a doc, deleting a file or updating a package cannot leave
// a dead pointer behind; the installed source a spec cites as file and line included (WORKFLOW.md
// section 1). A path counts when it starts with a root and a slash on its own, not inside a web
// address or a longer path (the docs in example.org/docs/ or src/docs/). A folder name may hold a
// framework's route syntax, such as (group), [slug] or [[...params]].
const TEXT = /\.(md|mdx|ts|tsx|mts|mjs|cjs|js|json|ya?ml|css|php)$|^\.(gitignore|prettierignore|env\.example)$/;
const LOCKFILES = new Set(["package-lock.json", "composer.lock", "pnpm-lock.yaml", "yarn.lock"]);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SEGMENT = String.raw`(?:[\w.@-]|\([\w.-]+\)|\[\[?(?:\.\.\.)?[\w-]+\]\]?)+`;
const PATH = new RegExp(
  String.raw`(?<![\w./@-])(?:${config.pathRoots.map(escape).join("|")})\/(?:${SEGMENT}(?:\/${SEGMENT})*\/?)?`,
  "g",
);
// A replaced decision is never edited again (WORKFLOW.md section 4, step 7), so the paths it
// named stay as they were. Only the front matter's status counts, not a line quoted in the body.
const replaced = (text) =>
  /^status: Replaced by /m.test(/^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "");
const skip = new Set(config.skipDirs);
const elsewhere = (file) =>
  Object.keys(config.linksSkip).some((known) => file === known || file.startsWith(`${known}/`));
const planned = (named) =>
  Object.keys(config.notInRepo).some((known) => named === known || named.startsWith(`${known}/`));

function textFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) textFiles(full, out);
    else if (TEXT.test(entry.name) && !LOCKFILES.has(entry.name)) out.push(full);
  }
  return out;
}

test("every path named in the repository under its pathRoots exists", () => {
  const missing = [];
  for (const file of textFiles(root)) {
    const rel = posix(path.relative(root, file));
    if (elsewhere(rel)) continue;
    const text = fs.readFileSync(file, "utf8");
    if (rel.startsWith("docs/adr/") && replaced(text)) continue;
    for (const [match] of text.matchAll(PATH)) {
      const named = match.replace(/\.+$/, "").replace(/\/$/, "");
      if (!planned(named) && !fs.existsSync(path.join(root, named))) missing.push(`${rel}: ${named}`);
    }
  }
  assert.deepEqual(missing, [], "fix the path, or list it with its reason under notInRepo in the docs folder's workflow.json");
});
