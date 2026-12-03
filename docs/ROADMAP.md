# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. Deferred work is GitHub Issues (`docs/CONTEXT.md` section 9); the history before 2026-12-03 is `docs/archive/PLAN.md`. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-03)

- **Done:** the way of working comes from Hoshiflow (`docs/workflow/`), with this project's part in `docs/CONTEXT.md`; Hoshiask is one of the kit's two pilots. Pull request #14 (the dependency advisories) is merged.
- **Next:** the fourth deep check's fixes, in this order: `fix/security-hardening`, `fix/ticket-workflow-and-import`, `fix/front-end-accessibility`, `fix/remove-dead-code`. They exist as local branches (9, 24, 37 and 48 commits) and are not pushed yet; each goes up as its own pull request, after this one, with any status it wrote into the old plan moved to this file.
- **Then:** the architecture issues #43 to #45; the design direction for #39 waits for the maintainer.
- **Waiting on the maintainer:** the defaults of the fourth deep check and two GitHub settings (`docs/archive/PLAN.md`, "Fourth deep check"); server steps wait for a server (`docs/agents/pending-actions.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: none yet.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): none yet.
