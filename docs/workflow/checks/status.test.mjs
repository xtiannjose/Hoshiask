import assert from "node:assert/strict";
import { test } from "node:test";
import { config, exists, read } from "./config.mjs";

const lines = (rel) => (exists(rel) ? read(rel).split("\n") : []);
const rowsOf = (rel) =>
  lines(rel).flatMap((line) => {
    const [, id] = /^\| ([A-Z]+-\d+) \|/.exec(line) ?? [];
    const [, status] = /\| ([^|]*) \|\s*$/.exec(line) ?? [];
    return id && status !== undefined ? [{ id, status: status.trim() }] : [];
  });

// Done and Dropped rows live in the archive, so the backlog holds only what is still open, and
// an ID is never used twice across the two files (WORKFLOW.md section 4, step 1).
test("keeps Done and Dropped backlog rows in docs/archive/BACKLOG-DONE.md", () => {
  const left = rowsOf("docs/BACKLOG.md").filter(({ status }) => /^(?:Done|Dropped)\b/.test(status));
  assert.deepEqual(left.map(({ id }) => id), []);
});

test("uses each backlog ID once across the backlog and its archive", () => {
  const ids = [...rowsOf("docs/BACKLOG.md"), ...rowsOf("docs/archive/BACKLOG-DONE.md")].map((r) => r.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

// A session reads only the "Now" block at the top of the roadmap, so the block stays first,
// short, and inside the first 20 lines (WORKFLOW.md section 4, step 1).
test("opens the roadmap with a dated Now block of at most 10 lines, inside the first 20", () => {
  const roadmap = lines("docs/ROADMAP.md");
  const start = roadmap.findIndex((line) => line.startsWith("## "));
  const end = roadmap.findIndex((line, i) => i > start && line.startsWith("## "));
  assert.match(roadmap[start] ?? "docs/ROADMAP.md is missing", /^## Now \(\d{4}-\d{2}-\d{2}\)\s*$/);
  assert.ok(end > start, "the Now block needs a section after it");
  assert.ok(roadmap.slice(start + 1, end).filter((l) => l.trim()).length <= 10, "Now block over 10 lines");
  assert.ok(end <= 20, "the Now block must end inside the first 20 lines");
});

// Every session loads these files whole, and adherence falls as they grow. A new rule there
// replaces or shortens an old one; reference material goes behind a pointer.
test(`keeps each file every session loads under ${config.maxLines} lines, all under ${config.maxWords} words`, () => {
  assert.deepEqual(config.loaded.filter((name) => !exists(name)), [], "a file every session loads is missing");
  const files = config.loaded.map((name) => ({ name, text: read(name).trimEnd() }));
  const long = files.filter(({ text }) => text.split("\n").length > config.maxLines);
  assert.deepEqual(long.map(({ name, text }) => `${name}: ${text.split("\n").length} lines`), []);
  const words = files.reduce((sum, { text }) => sum + text.split(/\s+/).length, 0);
  assert.ok(words <= config.maxWords, `${words} words in ${config.loaded.join(", ")}`);
});
