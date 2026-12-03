# Hoshiask

Instructions for Claude Code. How we work is in `docs/workflow/WORKFLOW.md` (from Hoshiflow, the owner's workflow kit) and this project's own part in `docs/CONTEXT.md`, both imported below; this file adds only what applies to Claude.

@AGENTS.md
@docs/workflow/WORKFLOW.md
@docs/CONTEXT.md

## Working as Claude

- The project's hooks (`.claude/settings.json`) block dangerous git commands and run Pint after each edit; Claude does not edit them, or the settings' deny rules.
- Look at a visible change in the running app, not only in tests.
- The review pass before a pull request (`docs/workflow/WORKFLOW.md` section 4, step 13) is the `code-review` skill with the branch as its target, plus `security-review` when that step asks for it.

## Agent skills

- **Issue tracker:** GitHub Issues on `xtiannjose/Hoshiask` through `gh` (`docs/agents/issue-tracker.md`); the five triage labels in `docs/agents/triage-labels.md`.
- **Domain docs:** single context, `GLOSSARY.md` and `docs/adr/` (`docs/agents/domain.md`).
- **Tooling:** the plugins, skills, servers, hooks and command-line tools, with how to install them and their Windows quirks: `docs/agents/tooling.md`. Keep it current when one is added or removed.

## Agents

1. At most 4 agents in parallel, and at most 2 review agents per batch.
2. Give each agent a written brief: the goal, the files it may write, what it must not touch, what to return.
3. Split work so two agents never write the same file.
4. Read what an agent wrote before relying on it; its summary is a claim, not proof.
