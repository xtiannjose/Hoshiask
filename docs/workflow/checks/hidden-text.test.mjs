import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { config, posix, root } from "./config.mjs";

// Agents read these files as instructions, so text a person cannot see can steer an agent
// unnoticed: zero-width and joiner characters, direction overrides, tag characters and variation
// selectors (the "rules file backdoor"). Unicode's own classes name them: every default-ignorable
// code point and every direction control.
const HIDDEN = /[\p{Default_Ignorable_Code_Point}\p{Bidi_Control}]/u;

// The instruction files: the root's Markdown, the docs, and the agent, CI and hook settings (in
// Husky's folder or a plain core.hooksPath one, whose hooks have no extension); not installed
// packages, agents' worktrees, or the personal settings git ignores.
const SKIP = new Set(["node_modules", "vendor", "worktrees", "settings.local.json"]);
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        if (SKIP.has(entry.name)) return [];
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      })
    : [];
const files = [
  ...fs.readdirSync(root).filter((name) => name.endsWith(".md")),
  ...["docs", ".claude", ".github", ".husky", ".githooks"].flatMap((dir) => walk(path.join(root, dir))),
]
  .map((file) => posix(path.relative(root, path.resolve(root, file))))
  .filter((file) => /\.(md|json|ya?ml|mjs|sh)$|^\.(husky|githooks)\/[^./]+$/.test(file));

test("the instruction files are found, the files every session loads among them", () => {
  assert.deepEqual(config.loaded.filter((name) => !files.includes(name)), []);
});

test("the instruction files hold no characters a person cannot see", () => {
  const bad = [];
  for (const file of files) {
    fs.readFileSync(path.join(root, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        let col = 0;
        for (const ch of line) {
          col += 1;
          if (HIDDEN.test(ch)) {
            const code = (ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0");
            bad.push(`${file}:${i + 1}:${col} U+${code}`);
          }
        }
      });
  }
  assert.deepEqual(bad, [], "delete these characters, or retype the line");
});
