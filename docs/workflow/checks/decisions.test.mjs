import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { config, exists, read, root } from "./config.mjs";

// Every decision says whether it still applies, so a reader who finds one by its ID knows at once
// whether to follow it or read the one that replaced it. A decision applies in whole or not at
// all. Each is a file docs/adr/<NNNN>-<slug>.md, cited as ADR-<NNNN> or by its path, with a
// `status:` line in the front matter: Active, or "Replaced by ADR-<NNNN>" (WORKFLOW.md section 4,
// step 7).
const dir = path.join(root, "docs", "adr");
const names = fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("_") && f !== "README.md")
  : [];
const decisions = names.flatMap((file) => {
  const [, num] = /^(\d{4})-[a-z0-9-]+\.md$/.exec(file) ?? [];
  if (!num) return [];
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(path.join(dir, file), "utf8"));
  const status = /^status: (.*)$/m.exec(front?.[1] ?? "")?.[1] ?? "";
  return [{ id: `ADR-${num}`, status: status.trim(), file }];
});
const STATUS = /^(?:Active|Replaced by (ADR-\d{4}(?:, ADR-\d{4})*))$/;
const CITED = /\bADR-(\d{4})\b|(?<![\w./-])docs\/adr\/(\d{4})-/g;
const num = (id) => Number(id.slice(4));

test("names each decision docs/adr/<NNNN>-<slug>.md", () => {
  assert.deepEqual(names.filter((f) => !/^\d{4}-[a-z0-9-]+\.md$/.test(f)), []);
});

test("gives each decision a unique number", () => {
  const ids = decisions.map(({ id }) => id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test("gives each decision a status: Active or Replaced by ADR-xxxx", () => {
  const bad = decisions.filter(({ status }) => !STATUS.test(status));
  assert.deepEqual(bad.map(({ file, status }) => `${file}: "${status}"`), []);
});

test("replaces a decision only with a newer one that exists", () => {
  const ids = new Set(decisions.map(({ id }) => id));
  const bad = [];
  for (const { id, status } of decisions) {
    for (const other of STATUS.exec(status)?.[1]?.split(", ") ?? []) {
      if (!ids.has(other)) bad.push(`${id}: ${other} does not exist`);
      else if (num(other) <= num(id)) bad.push(`${id}: ${other} is not newer`);
    }
  }
  assert.deepEqual(bad, []);
});

// The files every session loads state the rules in force, so citing a replaced decision there
// sends the reader to a rule that no longer applies. A session also reads the roadmap's first
// 20 lines, its "Now" block.
test("is cited only by its active decisions in the text every session reads", () => {
  const status = new Map(decisions.map(({ id, status }) => [id, status]));
  const active = (id) => {
    const by = STATUS.exec(status.get(id) ?? "")?.[1];
    return by ? by.split(", ").flatMap(active) : status.get(id) === "Active" ? [id] : [];
  };
  const read20 = [...config.loaded.map((f) => [f, Infinity]), ["docs/ROADMAP.md", 20]];
  const bad = [];
  for (const [name, upTo] of read20) {
    if (!exists(name)) continue;
    read(name)
      .split("\n")
      .slice(0, upTo)
      .forEach((line, i) => {
        for (const [, byId, byPath] of line.matchAll(CITED)) {
          const id = `ADR-${byId ?? byPath}`;
          const s = status.get(id);
          if (s === undefined) bad.push(`${name}:${i + 1} cites ${id}, which does not exist`);
          else if (s !== "Active")
            bad.push(`${name}:${i + 1} cites ${id}; cite ${active(id).join(", ") || s} instead`);
        }
      });
  }
  assert.deepEqual(bad, []);
});
