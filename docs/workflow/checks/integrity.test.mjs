import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { posix, root } from "./config.mjs";

// Everything in docs/workflow/ is a copy from Hoshiflow, and VERSION holds each file's SHA-256,
// so an edit made in a project fails here and goes to Hoshiflow instead (WORKFLOW.md, intro).
// Line endings do not count: the hash is taken over the text with LF endings.
const dir = path.join(root, "docs", "workflow");
const sha = (file) =>
  createHash("sha256").update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex");
const [version = "", ...entries] = fs
  .readFileSync(path.join(dir, "VERSION"), "utf8")
  .split(/\r?\n/)
  .filter(Boolean);
const listed = new Map(entries.map((line) => [line.slice(66), line.slice(0, 64)]));

test("docs/workflow/ matches the Hoshiflow version in its VERSION file", () => {
  const files = fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map(posix)
    .filter((f) => f !== "VERSION" && fs.statSync(path.join(dir, f)).isFile());
  const bad = [
    ...files.filter((f) => !listed.has(f)).map((f) => `${f}: not in ${version}`),
    ...[...listed.keys()].filter((f) => !files.includes(f)).map((f) => `${f}: missing`),
    ...files
      .filter((f) => listed.has(f) && listed.get(f) !== sha(path.join(dir, f)))
      .map((f) => `${f}: edited here`),
  ];
  assert.deepEqual(bad, [], `docs/workflow/ differs from ${version}: change Hoshiflow and sync, never here`);
});
