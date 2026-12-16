// The settings the kit's checks share. A project changes them in a workflow.json in its docs
// folder, where every key is optional and replaces the default below; that file is the project's.
import fs from "node:fs";
import path from "node:path";

export const root = process.cwd();
const own = path.join(root, "docs", "workflow.json");

export const config = {
  // The files every session loads whole: each under maxLines, all together under maxWords.
  loaded: ["CLAUDE.md", "AGENTS.md", "docs/workflow/WORKFLOW.md", "docs/CONTEXT.md"],
  maxLines: 200,
  maxWords: 5600,
  // Folders the docs-path check never reads: installed packages, agents' worktrees (a whole
  // second checkout), build output, runtime data.
  skipDirs: [
    "node_modules",
    "worktrees",
    "vendor",
    ".git",
    ".next",
    ".vercel",
    "storage",
    "bootstrap",
    "public",
    "data",
    "dist",
    "build",
    "coverage",
    "test-results",
    "playwright-report",
  ],
  // The folders whose paths the path check follows wherever they are named: the docs, and the
  // installed packages whose source a spec cites. A project adds its own source folders.
  pathRoots: ["docs", "node_modules", "vendor"],
  // Paths named on purpose but not in the repository, each with its reason, such as a planned doc
  // or a removed file that history names: { "<path>": "<why it is not here>" }. A folder covers
  // every file in it.
  notInRepo: {},
  // Files or folders whose paths point into another repository, each with its reason; the path
  // check does not read them.
  linksSkip: {},
  // Where the tests a spec cites live, and how many citations the specs must at least hold, so
  // the spec check fails when its pattern stops matching instead of checking nothing.
  testDirs: ["src", "tests"],
  minSpecCitations: 0,
  ...(fs.existsSync(own) ? JSON.parse(fs.readFileSync(own, "utf8")) : {}),
};

export const exists = (rel) => fs.existsSync(path.join(root, rel));
export const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
export const posix = (p) => p.split(path.sep).join("/");
