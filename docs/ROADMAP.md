# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. Deferred work is GitHub Issues (`docs/CONTEXT.md` section 9); the history before 2026-12-03 is `docs/archive/PLAN.md`. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-16)

- **Done:** the way of working comes from Hoshiflow (`docs/workflow/`, synced in #50 to the kit with its path-check fix), with this project's part in `docs/CONTEXT.md`; Hoshiask is one of the kit's two pilots. #51 cleared the dependency advisories that turned `main`'s audit red on 2026-12-14.
- **Next:** the fourth deep check's fixes, in this order: `fix/security-hardening`, `fix/ticket-workflow-and-import`, `fix/front-end-accessibility`, `fix/remove-dead-code`. They exist as local branches (9, 24, 37 and 48 commits, each 5 behind `main` on 2026-12-16) and are not pushed yet; each goes up as its own pull request, with any status it wrote into the old plan moved to this file.
- **Then:** the architecture issues #43 to #45; the CI and check-command issues #52 and #53 once the maintainer picks an option; the design direction for #39 waits for the maintainer.
- **Waiting on the maintainer:** the defaults of the fourth deep check and two GitHub settings (`docs/archive/PLAN.md`, "Fourth deep check"); an option in #52 and #53; server steps wait for a server (`docs/agents/pending-actions.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-16, on Laravel's new advisories: `composer audit` found 24 advisories in 6 packages (1 high, CVE-2026-142610 in `laravel/framework`) and `npm audit` 1 low; #51 cleared all of them, with Laravel 13.47.0 past every advisory in `gh api repos/laravel/framework/security-advisories`. December to that date: 2 pull requests merged (#48, #49), none sent back with corrections, no reverts, no flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): none yet.
