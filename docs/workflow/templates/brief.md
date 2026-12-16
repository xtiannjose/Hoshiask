# Brief: <change name>

<!-- Copy this file to docs/specs/<change-name>.md (lowercase words with hyphens) for a change with
more than one sensible approach and no rules of its own (no user input, personal data, roles or
outside service): a refactor, a tool, a new component, a change to how we work. A feature with rules
of its own gets the full spec instead (spec.md, beside this file). The owner picks the approach before any code;
there is no interview or critique round. How briefs are used: docs/workflow/WORKFLOW.md section 4,
step 2. Delete these comments. -->

| | |
| --- | --- |
| Status | Draft, Approved or Built |
| Updated | YYYY-MM-DD |
| Related | Backlog, roadmap and decision IDs; the main code paths |

## 1. Problem

One or two sentences: what is wrong or missing, and for whom.

## 2. Approaches

Two or three real options, each with what it costs and what it risks. Library behaviour an option relies on is cited by its installed file and line.

| Approach | For | Against |
| --- | --- | --- |
| A: | | |
| B: | | |

**Pick:** A, because <reason>. **The owner's choice:** <answer and date>.

## 3. Done when

Each item answers yes or no, with the test or check that proves it after "Check:". A test is named as in the spec template (`` `file.test.ts` > "test title" ``, "to write:" before one not written yet), so the spec check in `docs/workflow/checks/` finds it; a check that is not a test (CI's job, a screenshot, a read in review) is named in words. Once the brief is built, these items bind like a spec's criteria (`docs/workflow/WORKFLOW.md` section 4, step 2).

- … Check: `file.test.ts` > "test title".

## 4. Non-goals

What this change leaves alone, and why.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| | | |
