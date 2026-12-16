# How we work

The way of working the owner's projects share, for people and every AI agent alike. Everything in `docs/workflow/` is a copy from Hoshiflow, the owner's workflow kit: a change goes into Hoshiflow and reaches each project with a sync, and the checks in `docs/workflow/checks/`, part of the check command, fail on a local edit. Each project's `docs/CONTEXT.md` holds what is its own (stack, environments, commands, gotchas, additions to these rules) and wins where the two differ; it also names the **check command** (run before every commit), the **full check** (the check command plus the browser tests) and the **host** (where the site runs, and its rollback). Each fact has one home: change it there, and link to it. Other docs cite this file's section and item numbers, so they stay put.

## 1. Always and never

- **Always:** the check command before a commit; a feature branch and Conventional Commits; the Definition of Done (section 5) before calling work finished; a decision or a deferred idea written down (`docs/adr/`, `docs/BACKLOG.md`), never left in a conversation; the installed source before relying on a library's behaviour (the package's code, or the docs it ships), cited as file and line in the spec or plan.
- **Never:** `--no-verify` or a push to `main`; a committed `.env` file (only the `.env.example` templates) or secret; a dependency without a decision (check the platform and the installed packages first).
- **Comments** explain why, and cite the decision or backlog ID. Deferred work is a row in `docs/BACKLOG.md` with an ID, never a `TODO` or `FIXME`. A deliberate shortcut gets a `ponytail:` comment that names its limit and the upgrade path.

## 2. Testing rules

1. Logic with a branch gets a unit test: rules, endpoints and form handlers.
2. A bug fix comes with a test that fails before the fix. A reviewer checks rules 1 and 2: whether the right thing is tested.
3. A new content rule becomes a check in the content tests, with a message that names the file or entry.
4. A new page goes into the browser smoke test and the sitemap; a new interaction gets a browser test.
5. After a visible change, run the visual tests; refresh the references only for an intended change, after looking at the differences.
6. Tests never reach outside services: browser tests run with the mail settings blank, and unit tests fake the network and the file system.
7. No coverage minimum: the coverage report is a map of untested branches, not a gate.
8. No `.only` left in a test.
9. A failed browser test keeps its trace in CI; rerun it locally with tracing on.
10. A flaky test (it fails, then passes on a rerun) is a bug: it gets a backlog row with the failing run's link and is fixed. Runs have no retries.

## 3. Security rules

1. Secrets live only in `.env` files or the host's settings, typed by the owner, and are never committed, logged or pasted into a chat. The agent's project settings deny reading the `.env` files that hold values (`.env.example` stays readable) and editing those settings.
2. Never skip the hooks: the secret scan (Gitleaks) is the last check before a secret reaches GitHub.
3. What people type about themselves into a form is personal data. It goes only where `docs/CONTEXT.md` says; never into logs, analytics, error messages, git, or tests about real people. Tests use invented names and `example.org` addresses.
4. Input from outside is validated where it enters, with a schema and length limits.
5. Security headers (a content security policy, HSTS, no framing) are set in one place; loosening them needs a decision.
6. The dependency audit stays at zero high findings; an exception or a new dependency needs a decision.
7. Live sites and outside services are read-only: no submitting a live form, no real email from tests.

## 4. How to work

Which process for which change (every change also meets section 5):

| Change | Process |
| --- | --- |
| Copy, an image, a post, a fact, a plain page | No spec: a branch, the change, the check command, a pull request; the content rules in `docs/CONTEXT.md`; a new page also gets its smoke test and sitemap entry |
| A change with several sensible approaches | A brief first (step 2) |
| A change to a feature that has a spec | Read the spec; its tasks run in group mode; the spec changes in the same pull request (steps 2 and 3) |
| A new feature with rules of its own | The spec first (interview, critique, the owner's approval), then its tasks, then group mode (steps 2 and 3) |
| A bug fix: behaviour a spec, a test or these docs already rule out | Reproduce it, a test that fails first, then the fix (step 12). Behaviour no spec covers is a spec change: the owner approves the new criterion, then it is a change to a feature that has a spec. In a project with no specs, the owner agrees the expected behaviour instead, and the failing test records it |
| A merged change that broke something | Roll back the host, then a revert through a pull request (step 9) |
| A dependency update or a security advisory | Its own branch (steps 8 and 9); a new dependency needs a decision (step 7) and the owner's yes (section 6) |
| A changed decision | The owner decides; then a new decision file, and the citations move to it in the same pull request (step 7) |
| DNS, hosting, servers, real email, secrets | Ask the owner first (section 6) |

1. Read this file, `docs/CONTEXT.md` and the "Now" block at the top of `docs/ROADMAP.md` (its first 20 lines; a test keeps it there); open the rest of the roadmap, the backlog or a spec when the work names them. Work the current phase, or what the "Now" block names when the roadmap has no phases. A new idea or a deferral becomes a row in `docs/BACKLOG.md`, and the current work keeps its scope. The pull request that finishes work also files it: a Done or Dropped backlog row moves to `docs/archive/BACKLOG-DONE.md`, a finished roadmap row to `docs/archive/ROADMAP-DONE.md` (with its section once every row in it has moved), a finished group's tasks to `docs/archive/tasks/<spec>.md`, and the "Now" block says what comes next.
2. A feature with rules of its own (user input, personal data, roles, an outside service) has a spec in `docs/specs/`: read it before changing the feature. A new feature of that kind gets its spec first, from `docs/workflow/templates/spec.md`: an interview with the owner, a critique by a reviewer who was not in the interview, then the owner approves it, all before any code. A change with more than one sensible approach but no rules of its own (a refactor, a tool, a change to how we work) gets a **brief** instead, from `docs/workflow/templates/brief.md`: the owner picks one of its approaches before any code. Once built, a brief binds like a spec: its "Done when" items count as acceptance criteria, for the bug-fix row of the table above and for the Definition of Done (section 5, item 3).
3. **Spec tasks run in group mode:** every task of one backlog row, on one branch, in one pull request. When the owner says "Read docs/specs/<spec>.md and do Group T-<NN>", follow `docs/workflow/PROMPTS.md`, "Group mode": a readiness review of the tasks against today's code, then the plan and the owner's yes, which also covers the group's commits, push and pull request; each task test-first, with the check command and a commit; stop early on a real bug or after two failed fixes; finish with the browser tests, the review pass, the push, the pull request and its checks; report each task's "done when" with its evidence.
4. Branch from `main` as `feature/<topic>`, one batch of related work per branch.
5. Commit one logical change at a time (in a group, one commit per task), as Conventional Commits whose subject names the change and its ID when it has one (`feat(contact): refuse partial mail settings (T-80)`; a copy fix may have none). The body has labelled lines, so a later reader finds what to change without opening the diff: `What:` (what changed, in one or two plain sentences), `Where:` (the files or areas), `Why:` (the reason, with the spec, decision or backlog ID) and `Change it later in:` (the one place to edit a rule, limit or setting, left out when there is none). AI-assisted commits keep their `Co-Authored-By` line. A commit that only reformats code is its own commit, listed in `.git-blame-ignore-revs`.
6. Open a pull request into `main` with what changed and the evidence (section 5): one line per commit with its What and Why, and `Owner's review: none yet` as the last line before any attribution. When the owner sends corrections, that line becomes the number of problems found and the commits that fixed them. The owner reviews and merges. Pull requests merge as merge commits only; the branch is deleted after the merge, and "Update branch" brings a pull request that fell behind `main` up to date.
7. A decision is a file in `docs/adr/`, from `docs/workflow/templates/decision.md`. The owner makes each decision, and each change to one. To change one, add a new file and set the old one's status to `Replaced by` it; nothing else in an old decision is edited. In the same pull request, the files every session loads and the roadmap's "Now" block cite the new decision instead of the old one (the decisions check fails on a stale citation there).
8. Once a month, and when the framework announces a security release: the outdated and audit commands, the framework's security advisories (the audit lags them by days), and the link check; the date, the result and the month's tally (merged pull requests, those the owner sent back with corrections, reverts, flaky tests filed) go into `docs/ROADMAP.md` ("Always on"). Patch on its own branch. A Critical advisory for the framework is patched and deployed within 48 hours.
9. Merge a pull request, Dependabot's included, only when CI is green. A merged change that breaks something is undone with `git revert -m 1 <merge commit>` (a plain commit, such as one made straight on `main`, reverts without `-m 1`) on a new branch and a pull request, so `main` keeps its history; the host goes back first. The change comes back later by reverting the revert commit on a new branch, with the fix on top: git counts the reverted commits as merged, so a pull request from the old branch would bring only the fix.
10. The project is backed up when the owner asks.
11. **AI agents** (Claude Code, Codex, Cursor or any other) also follow these, besides section 6:
    - Report at the end of the work: what is done, what is verified, the calls made without asking, and what needs the owner's decision.
    - After opening or pushing to a pull request, read its checks (`gh pr checks <number>`) before calling it ready. A check that passes on this computer can fail on a fresh clone.
    - Start a new branch from `main` once the pull requests it builds on are merged. When waiting is not practical, say so in the pull request and merge `main` into the branch after the others land.
    - A change to how we work goes into these docs, in its one home (Hoshiflow for every project, `docs/CONTEXT.md` for one), never only into the tool's own memory or settings.
    - Subagents: at most 4 at a time, and at most 2 of them reviewing. Each gets a written brief: the goal, the files it may write, what it must not touch, and what to return. Two agents never write the same file. What an agent wrote is read before it is relied on: its summary is a claim, not proof.
12. **When something breaks, reproduce it first:** the smallest command or test that fails. Read the real error where it is written (`docs/CONTEXT.md` lists where). Then list the likely causes with the evidence for and against each, run the cheapest test that tells them apart, and fix the cause, keeping the failing test (section 2, rule 2). Two attempts that leave the same check failing: stop and report.
13. **The review pass** comes before the pull request opens, for a change to code, tests or settings: the author has the whole branch reviewed for bugs (for Claude, the skill named in `CLAUDE.md`), plus a security review when the change touches user input, personal data, logins or roles, the security headers, secrets or settings, or packages. Each finding is fixed in a new commit or kept with a reason, and the pull request lists them. The owner's review follows (`docs/workflow/PROMPTS.md`, "Reviewing a group").

## 5. Definition of Done

Work is done when it is ready to merge; the owner's merge is the acceptance. Every change meets items 1 to 6, and a visible change also items 7 to 10:
1. The check command passes.
2. The testing rules (section 2) are met.
3. A change to a feature with a spec meets the spec's acceptance criteria, and updates the spec (criteria, test column, changes) in the same pull request. A bug fix that only restores what a criterion already promises adds no Changes row.
4. Docs the change makes wrong are fixed in their one home, with a decision, backlog or roadmap row where one applies.
5. Committed on a feature branch with Conventional Commits, all hooks passed.
6. A pull request is open with evidence (before and after) and, for a change to code, tests or settings, the review pass's findings (section 4, step 13), and CI is green.
7. The browser tests pass, and the visual tests pass after looking at any differences.
8. Looked at in a browser at 375, 768 and 1280 px, with reduced motion checked if anything animates; the pull request shows the screenshots or says what was checked.
9. The content rules in `docs/CONTEXT.md` hold.
10. A new page has its smoke test and sitemap entry.

## 6. Ask first

These need the owner's yes before anyone acts:
- DNS, the domain, hosting settings, and anything on a server (deploys, Docker, firewall, backups): plan it in the project's hosting doc, run it only when the owner says go.
- Sending real email, and the accounts that send it.
- Adding a dependency or changing the stack.
- Secrets: the owner types them (section 3, rule 1).
- A step that needs a secret or an account an agent does not have: the agent writes it as an **owner step** and waits. An owner step is numbered actions: where to go (the app, then each menu or button by its label), what to click or type (commands ready to paste), and what the owner sees when it worked.
- Merging into `main` (the owner merges) and refreshing the backup.

AI agents, in addition:
- Commit, push and open a pull request (`gh pr create`) only when the owner asks. The owner's yes to a group's plan is that ask (section 4, step 3).
- Merge locally only when the owner asks: a clean tree, the full check green, then `git merge --no-ff` with a message that lists what it brings in.
