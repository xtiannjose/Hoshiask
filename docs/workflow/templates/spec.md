# Spec: <feature name>

<!-- Copy this file to docs/specs/<feature-name>.md (lowercase words with hyphens). How specs are
made and used: docs/workflow/WORKFLOW.md section 4, steps 2 and 3. Delete these comments. -->

| | |
| --- | --- |
| Status | Draft, Approved or Built |
| Kind | As-built (written from existing code, tests and decisions) or Forward (written before the code) |
| Updated | YYYY-MM-DD |
| Related | Roadmap, backlog and decision IDs; the main code paths |

## 1. Problem and users

One or two sentences: the problem, and who has it.

## 2. User stories

- **US-1:** As a <user>, I want <goal>, so that <reason>.

## 3. Acceptance criteria

Each one is answered with yes or no. The test column names the test that proves it (`` `file.test.ts` > "test title" ``; for a title built from a list, the fixed part, and the spec check in `docs/workflow/checks/` makes sure each quoted title exists; "to write:" before a test not written yet) and its layer (unit, browser, content, visual or manual), or "missing" with the backlog row that will add it.

| ID | Criterion | Story | Test |
| --- | --- | --- | --- |
| AC-1 | | US-1 | |

## 4. Edge cases

Every category is checked; one that does not apply says "n/a" and why.

1. Empty or missing
2. Invalid
3. Duplicates
4. Limits (size, length, count, rate)
5. Permissions and roles
6. Failures (a service down, timeouts, a full disk)
7. Stale data and concurrency (caches, two people editing)
8. Time (the time zone, dates, expiry)
9. Devices and access (phone, keyboard, screen reader, slow network, no JavaScript)
10. Abuse and security (spam, injection, secrets)

| ID | Category | Case | Expected | Test |
| --- | --- | --- | --- | --- |
| EC-1 | | | | |

## 5. Data and interfaces

For a feature that moves data: the fields, how each is validated where it enters (a schema), and what each endpoint or action accepts and returns. Otherwise "None".

## 6. Constraints

Link, do not copy: the rules in `docs/workflow/WORKFLOW.md` and `docs/CONTEXT.md` that bind this feature (accessibility, speed, content rules, personal data, security headers), plus any limit of its own.

## 7. Non-goals

What this feature does not do, and why.

## 8. Open questions

Each one ends answered, turned into a non-goal, or assigned to whoever owes the answer, with a safe default (a labelled placeholder).

| ID | Question | Who answers | Outcome |
| --- | --- | --- | --- |
| Q-1 | | | |

## 9. Critique

Done by a reviewer without the interview (a fresh agent, or the `grilling` skill). It covers: criteria that are vague or cannot be tested, missing edge cases, security, accessibility, mobile speed, personal data, and anything a developer would have to guess. List the issues ranked by importance, and what the owner kept or rejected, and why.

## Before "Approved"

- [ ] Problem and users in one or two sentences
- [ ] A user story for each thing a user can do
- [ ] Every acceptance criterion answers yes or no, and names its test or "missing"
- [ ] All 10 edge-case categories checked
- [ ] Non-goals listed
- [ ] Every open question answered, a non-goal, or assigned with a default
- [ ] Critique done, and the owner decided what to keep
- [ ] Missing tests are backlog rows; big decisions are files in `docs/adr/`
- [ ] Committed through a pull request

## Tasks

Written after approval, before any code, and run in group mode (`docs/workflow/WORKFLOW.md` section 4, step 3): one group per backlog row, ordered bottom-up, each task reviewable in 10 to 15 minutes. When a group is done, its pull request moves its tasks to `docs/archive/tasks/<spec>.md` (section 4, step 1).

### T-<NN>: <backlog row's title> (one pull request)

#### Task 1: <what changes> (<layer: data, rule, endpoint, content layer, page, check>)

- **Goal:** One sentence: what is true after this task.
- **Files:** The files it changes or adds.
- **Follow:** The existing code whose pattern it copies (a file and the function or test), or "new pattern" and why.
- **Depends on:** Earlier tasks, or nothing.
- **Library behaviour:** What the task relies on from a library, each with the installed file and line that shows it (`docs/workflow/WORKFLOW.md` section 1), or "none".
- **Done when:**
  - Each item checkable, taken from the criteria and edge cases it covers.
  - The new tests fail before the change and pass after it, and the check command passes.
- **Covers:** AC-<n>, EC-<n>, T-<NN>.

### Coverage

Every criterion and edge case this list closes, and the task that does it.

| Backlog item and spec ID | Task |
| --- | --- |
| T-<NN>: <what> (AC-<n>) | 1 |

## Changes

| Date | Change | Why |
| --- | --- | --- |
| | | |
