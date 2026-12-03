# Project context

This project's part of the instructions: what the code cannot tell you, and what it adds to the way of working in `docs/workflow/WORKFLOW.md`. Every session loads both files. Terms in **bold**, and the words used in code and on screen, are in `GLOSSARY.md` at the repository root.

## 1. Project overview

Hoshiask is a Laravel ticketing system for an organisation with field offices: clients file and follow tickets in a client portal (`/client`), and staff assign, answer, escalate, close and report on them in a staff console (`/admin`). The repository is **public**; it runs on fictional demo data, and there is no live server (deploy steps wait until one exists, `docs/agents/pending-actions.md`). Gaps left open on purpose while it is a demo: `docs/security.md`, "Left open on purpose while this is a demo app".

## 2. Tech stack

Laravel 13 on PHP 8.3; Blade, Tailwind 4 and Alpine (the CSP build), bundled by Vite; PostgreSQL in production, SQLite in the tests. The versions are in `composer.json` and `package.json`.

## 3. Environments and deployment

| | This computer | CI | Live |
| --- | --- | --- | --- |
| Runs on | `php artisan serve` and `npm run dev` (`docs/setup.md`) | GitHub Actions: SQLite, and PostgreSQL 16 | none yet |

The **host** does not exist yet, so a bad merge is undone only by a revert pull request (`docs/workflow/WORKFLOW.md` section 4, step 9). Settings: the names in `.env.example` and what each does in `docs/configuration.md`; values in `.env`, never in git. Feature knobs live in `config/hoshiask.php`, `security.php`, `retention.php`, `legal.php` and `observability.php`; code reads `config()`, and a new env var also goes in `.env.example` and `docs/configuration.md`.

## 4. Commands

| Command | What it does |
| --- | --- |
| `composer qa && npm run qa` | The **check command**, before every commit: Composer validate and audit, PHPStan, Pint, PHPUnit; ESLint, the docs checks (`check:docs`), Vitest, the build and `npm audit` |
| `npm run qa:full` | Added to the check command for the **full check**: the Playwright tests, after a screen changes |
| `php artisan test --parallel` | The PHP suite across cores, about 70 s; `--filter=<Class or test_method>` for one |
| `npx playwright test tests/e2e/admin-smoke.spec.js` | One browser test; it starts `php artisan serve` itself, on a database of its own (`docs/testing.md`) |
| `vendor/bin/pint` | Fix the PHP style |
| `php artisan hoshiask:ops-status` | Runtime health and advisories |

In PowerShell, call `npm.cmd` when script execution is restricted.

## 5. Folder structure

`docs/structure.md` is the map of the code: request flow, roles, folders, scheduled jobs, where to change what. `docs/README.md` indexes the other docs (setup, configuration, operations, testing, security, retention, import).

## 6. Guardrails

CI (`.github/workflows/ci.yml`): Gitleaks over the working tree, then the check command's steps, the docs checks among them, and the suite on PostgreSQL; `audit.yml` audits the dependencies weekly, and CodeQL scans the code. The project's Claude Code hooks block dangerous git commands and run Pint after each edit (`docs/agents/tooling.md`).

## 7. Coding conventions

- **Roles:** `client`, `technical`, `super_user`, `admin`, `shadow` (a hidden top-level monitor account). Role groups are constants on `App\Models\User`, and routes use them as `role:ticket_console` through `RoleMiddleware::ROLE_GROUPS`; change access by editing the group in `User`. Record-level rules live in `app/Policies`. Client-facing controllers authorize through `authorizeHidingFromClients()`, which answers 404 instead of 403. Check permission on the server, not only by hiding a button.
- **Services own the logic; controllers stay thin.** Every staff status change goes through `Admin/TicketStatusWorkflowService`. `SystemLogService::record('event.key', ...)` is the audit log: security-relevant actions and every data export write an entry.
- **Tickets:** `App\Enums\TicketStatus` is the one source for status values, labels and badge colours. A ticket can have several assignees: `assigned_to` is the primary, the `assignedUsers` pivot holds all; filter with `Ticket::applyAssignedToConstraint()`. Report numbers follow `docs/report-metrics.md` and count only `Ticket::applyReportableConstraint()` tickets.
- **Databases:** every query works on SQLite, PostgreSQL and MySQL: dates through `App\Support\DatabaseDateExpressions`, LIKE through `App\Support\LikePattern`.
- **Production advisories:** a feature adds its note to `hoshiask:ops-status` and `/health` through a listener for `App\Events\ProductionAdvisoriesRequested` in `app/Listeners`. A risky feature ships switched off behind a config flag, with a `--dry-run` where it applies and an ops-status advisory.
- **Scheduler:** `routes/console.php`; each entry chains `->withoutOverlapping()->onFailure($reportFailure('<command>'))`.
- **Front end:** `resources/js/app.js` registers shared behaviours from `lib/` and lazy-loads one `pages/` module per page, matched by a `data-*-page` attribute. Alpine components are registered with `Alpine.data()`, since the CSP build cannot evaluate inline JavaScript: scripts load from files, never inline `<script>`. Escape text people typed; no `{!! !!}` on it.
- **Line endings:** LF (`.gitattributes`). A file saved with CRLF fails `vendor/bin/pint --test`, so write files with the Edit or Write tool, not a Windows text-mode script.

## 8. Content rules

- Name things with the terms in `GLOSSARY.md`, in code, on screen, in docs and in pull requests. Before changing how field office, retention clean-up or backups work, read the matching decision in `docs/adr/`.
- A change in behaviour updates the matching document in the same pull request. After editing `docs/ticket-system-workflow.md` (the staff and client guide), regenerate its PDF with `php artisan hoshiask:build-workflow-pdf`.
- Screenshots and test data are fictional: no real names, phone numbers or addresses.

## 9. Additions to the workflow

What this project adds to `docs/workflow/WORKFLOW.md`, by its sections:
- **2, testing:** PHPUnit in `tests/` on in-memory SQLite, with fixtures from `tests/Traits/CreatesTestData` (`createClient`, `createSupportUser`, `createTicket`); `tests/TestCase.php` fakes the attachments disk, disables Vite and seeds the starter departments and categories. Vitest tests sit beside their module as `*.test.js`; Playwright in `tests/e2e/`. Guard tests such as `UiConsistencyGuardTest` and `QaAccessibilityMarkupTest` read Blade and JavaScript source text: renaming a shared partial or class updates them on purpose.
- **3, security:** the personal data is what clients and staff type into tickets, replies and their accounts; it stays in the database and the backups, and retention clean-up removes it on schedule (`docs/data-retention.md`, ADR-0002). The security headers are set in `app/Http/Middleware/SetSecurityHeaders.php`. How to report a vulnerability: `SECURITY.md`.
- **4, step 1, the backlog is GitHub Issues** on `xtiannjose/Hoshiask` (`gh`, `docs/agents/issue-tracker.md`), not a `docs/BACKLOG.md`: a new idea or a deferral becomes an issue labelled `needs-triage` (the labels: `docs/agents/triage-labels.md`), and the pull request that finishes it says `Closes #N`. Security fixes get no public issue (`SECURITY.md`).
- **4, step 1, status:** `docs/ROADMAP.md`; the history of the deep checks, the decisions already made and the steps for a new device are in `docs/archive/PLAN.md`.
- **4, steps 4 and 6, branches and pull requests:** branches are `feature/...`, `fix/...` or `docs/...`; the pull request body has **Summary** (before and now), **Evidence** (tests run, with counts) and **Merge Danger** (one-way or two-way door, and the blast radius), then the kit's line per commit and the `Owner's review` line.
- **4, step 8:** the frameworks are Laravel and the npm packages: `composer outdated laravel/framework`, `composer audit`, `npm audit`, and `gh api repos/laravel/framework/security-advisories`.
- **4, step 12:** errors are written in the check command's output, the CI log, `storage/logs/`, and System Logs in the staff console.
- **6, ask first:** server work waits for a server (`docs/agents/pending-actions.md`); the operations guide is `docs/operations.md`.

## 10. Gotchas

- **Worktrees:** Claude Code's `isolation: "worktree"` refuses to start on the maintainer's machine (drive-letter case); create worktrees with `git worktree add` in the session's scratchpad folder instead (`docs/agents/tooling.md`).
- **Migrations hold no data:** the starter data comes from `StarterDataSeeder`, so `database/schema/pgsql-schema.sql` can be regenerated.

## 11. Map of the docs

`docs/ROADMAP.md` (where things stand), GitHub Issues (deferred work), `docs/adr/` (decisions), `docs/specs/` (specs and briefs), `GLOSSARY.md` (one name for each thing), `docs/PROMPTS.md` (this project's docs-check questions and review search), `docs/README.md` (every other doc), `docs/agents/` (the skills' settings, the tooling, the maintainer's pending steps), `docs/archive/` (finished work, the old plan), `CONTRIBUTING.md` (the same rules, for people).
