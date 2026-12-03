# Prompts: this project's part

The ready prompts, group mode, the readiness review and the steps for reviewing a group are in `docs/workflow/PROMPTS.md` (from Hoshiflow). This file holds what is this project's own: the questions of the docs check, and the review's search for PHP, Blade and JavaScript.

## Checking the docs

How to run it: `docs/workflow/PROMPTS.md`, "Checking the docs". The twelve questions:

1. Session start: what is the current phase, and the next piece of work?
2. The owner says "Read docs/specs/<spec>.md and do Group T-<NN>": the steps, what needs the owner's yes, and when you commit and push.
3. Change a ticket status rule: which service, which tests, which docs change with it?
4. Fix a bug: a ticket moved back from Closed to Resolved is auto-closed again that night. Which process, and where does it end up?
5. You want to add a PHP package for PDF export. What do you do?
6. A merged pull request broke the test suite on PostgreSQL only. What do you do, in order?
7. You want to change how retention clean-up works.
8. What must happen before a pull request opens, and what goes in its body?
9. Where do secrets go, and which settings does a new feature need?
10. A Playwright test fails only in CI. How do you debug it?
11. A new idea comes up while you fix something else. Where does it go?
12. How many agents may run in parallel, and what are the rules for them?

## The review's search

Step 4 of "Reviewing a group" (`docs/workflow/PROMPTS.md`): every line a test file lost.

```bash
git diff $base -- 'tests/*.php' '*.test.js' 'tests/e2e/*.js' | grep -E '^-\s*(\$this->assert|expect|it\(|test\(|describe\(|public function test)'
```

Then the changed lines, searched for the usual AI mistakes. Each hit gets a look; many are fine:

```bash
git diff $base -U0 -- '*.php' '*.js' | grep -E '^\+\+\+ b/|^\+.*(\{!!|DB::raw|whereRaw|selectRaw|@phpstan-ignore|eslint-disable|markTestSkipped|\.(skip|only)\(|TODO|FIXME|catch|dd\(|dump\(|var_dump|<script)'
```

| Hit | Why it matters here |
| --- | --- |
| `{!!` | Unescaped output: never on text people typed (`docs/CONTEXT.md` section 7) |
| `DB::raw`, `whereRaw`, `selectRaw` | Must work on SQLite, PostgreSQL and MySQL, and take no input unbound (`docs/CONTEXT.md` section 7) |
| `@phpstan-ignore`, `eslint-disable` | Hides an error from the static analysis or lint |
| `markTestSkipped`, `.skip`, `.only` | A test that no longer runs |
| `TODO`, `FIXME` | Deferred work is a GitHub issue (`docs/CONTEXT.md` section 9) |
| `catch` | An error caught and only logged hides the failure |
| `dd(`, `dump(`, `var_dump` | Leftover debugging |
| `<script` | Inline scripts break the CSP build of Alpine (`docs/CONTEXT.md` section 7) |
