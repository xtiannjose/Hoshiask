# Prompts

How the owner asks an AI agent for work and reviews what comes back, and the steps the agent follows in a group ("Group mode", below). A short prompt is enough: the tasks in the spec carry the goal, the files, the limits and what "done" means. The prompts are typed or pasted. This file comes from Hoshiflow, like `docs/workflow/WORKFLOW.md`; each project's `docs/PROMPTS.md` holds its own part: the twelve questions of the docs check and the review's search for its stack.

## Before a group

1. Open a new chat in the project: one group per chat.
2. Pick the next group: the "Now" block at the top of `docs/ROADMAP.md` names it. A group is one backlog row's heading (`### T-<NN>: ...`) in the "Tasks" section at the end of its spec.
3. Merge the spec's own pull request first, then start from a clean tree on an up-to-date `main`: `git status` shows nothing to commit.

## Ready prompts

**A group of tasks.** This is usually all you type:

```text
Read docs/specs/<spec>.md and do Group T-<NN>.
```

"Group 2" also works: it counts the groups still open, from the top. Add a line only when something is special for this group, for example: "Only change those two files; the browser test comes later, in Task 9."

**One task, with a stop before its commit** (for a risky task, or to watch one closely):

```text
Read docs/specs/<spec>.md and do Task <N> only. Stop before the commit.
```

**Understand code before changing it:**

```text
Explain how <feature> works now: the files involved, how data flows through
them, and anything surprising. Don't change anything.
```

**A small fix:**

```text
In <file>, <the problem>. Expected: <what should happen>. Actual: <what happens>.
Find the cause and explain it before fixing. Start with a test that fails.
```

**A change with several sensible approaches** (a brief, `docs/workflow/WORKFLOW.md` section 4, step 2):

```text
Write a brief for <change> from docs/workflow/templates/brief.md: the problem, two
or three approaches with their trade-offs, and your pick. No code until I choose.
```

**A refactor** (new structure, same behaviour):

```text
Refactor <file or function> to <goal>. Behaviour must not change: every existing
test passes without being edited. Plan first.
```

**A second opinion:**

```text
Don't write code. I'm planning to <approach>. What could go wrong, and is there
a simpler way? Be critical.
```

**A self-review** (the agent does this before it opens the pull request; ask again whenever you want):

```text
Review this branch against each task's "done when" list. For each item, say
whether it's met and which test proves it. List anything you're unsure about.
Then run the check command and show me the end of the output.
```

**Look for the usual AI mistakes** (the agent runs the project's review search, below, and reads the new files):

```text
Review every change on this branch since it left main for: invented functions
or packages, new dependencies, changes outside the planned files, swallowed
errors, weakened or skipped tests, suppressed type or lint errors, values trusted
from the request, TODOs or placeholders, and helpers that repeat existing ones.
List each with its file and line. Don't fix anything yet.
```

**Explain a part:**

```text
Explain <file>, lines <X> to <Y>, in simple terms: what it does, why this
task needs it, and what would break without it.
```

**Simplify:**

```text
This is more complex than the task needs. Rewrite it as simply as possible,
in the style of <an existing function>. Same behaviour, same tests, no new
abstractions.
```

**Remove extras:**

```text
Undo every change outside <the planned files>, in a new commit. Keep only the
changes the group's tasks need.
```

## Group mode

What the agent does when the owner says "do Group T-<NN>" (`docs/workflow/WORKFLOW.md` section 4, step 3).

**The tasks.** Before code, a spec's work is cut into tasks in a "Tasks" section at the end of the spec (the format: `docs/workflow/templates/spec.md`): each with a goal, the files, the existing code it follows, what it depends on, and "done when" taken from the spec's criteria. They run bottom-up (data and migrations, rules with their tests, endpoints and form handlers, the content layer, pages), the happy path before the edge cases; each is reviewable in 10 to 15 minutes, with the check command passing after it. A **group** is every task of one backlog row: one branch, one pull request.

1. **Plan.** Check that the pull request of the group before it is merged (`gh pr list`), and say so in the plan when it is not. Run the readiness review (below) on the group's tasks; the fixes the owner keeps change the spec in the group's first commit. Read the spec and the group's tasks, then show one plan: what changes, the files, the existing code whose pattern each task follows, the library behaviour each task relies on with its installed file and line, the owner steps (`docs/workflow/WORKFLOW.md` section 6), the assumptions and the questions. Wait for the owner's yes; that yes also covers the group's commits, the push and the pull request. Change only the planned files; anything else is asked first.
2. **Each task, in order.** Write the tests first and watch them fail; change the code; run the check command; commit (`docs/workflow/WORKFLOW.md` section 4, step 5). Go on to the next task without stopping. In a task that only adds tests, a test proves itself by failing while the rule it guards is broken on purpose for a moment, a break that is never committed.
3. **Stop early** when a test finds a real bug (the fix becomes its own task, with that test as its failing test) or the same check still fails after two attempts at a fix: report the likely causes and the cheapest test that tells them apart.
4. **Finish.** Run the browser tests, and the visual tests for a visible change, then the review pass (`docs/workflow/WORKFLOW.md` section 4, step 13). File the group in the same branch (section 4, step 1): its tasks to `docs/archive/tasks/<spec>.md`, its backlog row to `docs/archive/BACKLOG-DONE.md`, the roadmap's "Now" block, and the spec's Changes rows (section 5, item 3). Push, open the pull request (section 4, step 6) and read its checks.
5. **Report** each task's "done when" items: met or not, and how each was checked, with the new tests' output failing before the change and passing after it, the end of the check command's output, and the calls made without asking (`docs/workflow/WORKFLOW.md` section 4, step 11). The owner reviews the pull request ("Reviewing a group", below) and merges it, or sends corrections, which come as new commits on the same branch.

The owner can still ask for one task with a stop before its commit ("do Task <N> only"). When the chat grows long, the next group starts in a new session: the spec, the roadmap and the commits hold the state.

### Readiness review

Group mode's first step, for every spec group. A group's tasks were written before the groups ahead of it changed the code, so fresh reviewers check them against today's code and the installed libraries. The reviewers are the Elephant-Goldfish Model's (EGM); its plugin stays switched off, and its files are read where the plugin keeps them, `~/.claude/plugins/cache/egm/egm/<version>/`.

1. **Send the reviewers,** each a fresh agent given nothing from the conversation: `implementation_readiness` and `codebase_details` together, then `style`. Each reads its persona in the plugin's `agents/` folder and, except `style`, `resources/document_standards/implementation-readiness-standard.md`; then the group's task lines in the spec, the spec above them for reference, the files the tasks touch, and the installed source of each library they rely on. Each returns findings with a severity, the spec's line and the evidence, and writes nothing.
2. **Check every finding** in the code or the installed source, merge duplicates, and keep the higher severity. A finding is dropped only with evidence a reviewer could read.
3. **Report to the owner** each finding with a proposed fix; a fix that needs a decision is explained in plain words, with a recommended option. The owner's answers become questions in the spec's "Open questions", and the kept fixes are the group's first commit.

## During the group

- **Read the plan before saying yes.** Does its scope match the group's tasks? Does it change only the tasks' files? Does the existing code it copies make sense? Are its assumptions right? Your yes also lets the agent commit each task, push the branch and open the pull request.
- **Make corrections specific:** say what and where ("use the message from AC-4, not a new one"), not "fix it".
- **Keep lasting decisions:** when you decide something that should outlive the chat, ask the agent to write it into the spec, or into a decision in `docs/adr/` for a bigger choice.
- **When the group is done,** the agent pushes, opens the pull request and reports; review it as below.
- **When the chat grows long or the answers start to wander,** end it and start the next group in a new chat. Nothing is lost: the spec, the roadmap and the commits hold the state.

## Checking the docs

A test of the docs themselves: a fresh agent, which has not seen the chat, answers the twelve everyday questions in the project's `docs/PROMPTS.md` from the docs alone. Run it after a large change to the files every session loads, after a Hoshiflow sync that changes `WORKFLOW.md`, and when a new model arrives; the score and the date go into `docs/ROADMAP.md` ("Always on"). Every miss is a doc defect to fix. In a new chat:

```text
Read-only: change no file. Start from CLAUDE.md (or AGENTS.md) as a new agent would
and open other docs only when a question needs them. Answer the twelve questions in
docs/PROMPTS.md, "Checking the docs". For each give the answer, the files you opened,
and any contradiction, stale fact or missing step; score it full, partial or miss.
Then list the doc defects with file and line, worst first.
```

## Reviewing a group

The agent's report holds each task's "done when" items (met or not, and how each was checked), the new tests' output (failing before the change, passing after it), the end of the check command's output, and the calls made without asking ("Group mode", step 5); the review pass's findings, each fixed or kept with a reason, are in the pull request (`docs/workflow/WORKFLOW.md` section 4, step 13). Read the output itself, not only the summary. On GitHub, the pull request shows the change commit by commit (its "Commits" tab) and file by file ("Files changed").

The commands below run in Git Bash (in VS Code: the terminal's + menu, Git Bash), with the group's branch checked out. First mark where the branch left `main`. Every command after compares with that point, so it shows every commit of the group, and any change not committed yet:

```bash
git fetch origin
base=$(git merge-base origin/main HEAD)
```

Review in this order:

1. **Commits:** one per task, each labelled What, Where and Why (`docs/workflow/WORKFLOW.md` section 4, step 5)? This prints them:
   ```bash
   git log --format='%h %s%n%b' $base..HEAD
   ```
2. **Files:** only the ones the plan named? `git diff --name-status $base` lists them; `A` marks a new file, which you read in full. In single-task mode the change is not committed yet: `git status --short` lists it, and `??` marks a new file.
3. **Packages:** does the diff of the package files (`package.json`, `composer.json`) print nothing? A new package needs your yes and a decision (`docs/workflow/WORKFLOW.md` section 6), and must be real: its registry page names its source.
4. **Tests:** do they cover the "done when" lists, and did they fail before the change for the right reason? An existing test may lose a line only for a reason you accept. The project's review search lists every line a test file lost.
5. **Logic:** does it do what the spec says? Every line is one you can explain; for the rest, use "Explain a part", or have it removed.
6. **Errors and edge cases:** what happens with bad input, or when a service or the disk fails? A `catch` changes what the user sees; one that only logs and carries on hides the failure.
7. **In the browser,** for a visible change: open it and try one edge case.

Then run the project's review search (its `docs/PROMPTS.md`) over the changed lines. Each hit gets a look; many are fine. No search finds a function or package that does not exist, a helper that repeats an existing one, a value trusted from the request, or code more complex than the task: look for those as you read.

Then decide:

- **Good:** merge the pull request on GitHub once its checks are green (`docs/workflow/WORKFLOW.md` section 4, step 9). In single-task mode, say "commit" instead.
- **A few problems:** send specific corrections ("the message must name the missing setting; fix it and add a test"). The agent fixes them in new commits on the same branch and updates the pull request's "Owner's review" line.
- **Wrong or messy:** close the pull request without merging, and plan again with what you learned. In single-task mode nothing is committed yet: Source Control, Discard All Changes.
- **The same problem after two tries:** stop prompting for fixes and debug: "Don't fix yet. Reproduce it, list three possible causes with the evidence for and against each, and the cheapest test that tells them apart."
