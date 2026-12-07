---
name: theater-resume
description: Session-start and work-loop protocol for building the "Should Not Matter" animated theater site in presentation/theater/. Use at the start of every session, after any context compaction or summary, before starting a new scene or milestone, and before committing. Covers how to resume from STATE.md, the one-scene work loop, git hygiene, and how to avoid losing work when context runs out.
---

# Theater build: resume and work protocol

This project is long: 26 scenes, 8 milestones. Your context **will** run out at some
point. The protocol below means nothing important lives only in your context.

## 1. Session-start ritual (always, in this order)

1. Read `presentation/theater/TASK.md` in full. It's short.
2. Read `presentation/theater/STATE.md` in full.
3. Read the last 15 entries of `presentation/theater/DECISIONS.md`.
4. Run `git status --short -- presentation/theater .claude/skills` and
   `git log --oneline -10`.
   - Check you're on branch `theater`. If it doesn't exist, create it:
     `git switch -c theater`.
   - If there are uncommitted changes under `presentation/theater`, the last session
     ended mid-item. Run the quick verification (step 5) before continuing. If it
     fails, the half-done item is the first thing to fix.
5. Quick verification: `cd presentation/theater && bun run typecheck && bun run
   lint:rules && bun run verify:facts`. If `node_modules` is missing, run `bun install`
   first.
6. Continue from **STATE.md → Now → Next action**. Do not re-plan from scratch.

If STATE.md and the code disagree, the code and git win. Fix STATE.md first, then
continue.

## 2. The work loop (one scene at a time)

```
pick the next ☐ scene in STATE.md
→ set Now: "Current item: Snn", "Next action: …"     (write STATE.md now)
→ read ONLY that scene in 04_script.md                 (grep -n "### Snn" and read to the next ###)
→ read the matching row in 02_timing.md
→ choreograph: write the scene's beat plan as a comment block at the top of src/scenes/snn-*.ts
   (entrances, exits, camera, "becomes" links to the previous and next scene)
→ implement
→ verify: the theater-verify skill §5 (scene Definition of Done)
→ review the screenshots of this scene's beats (open each PNG and look at it)
→ update the STATE.md scene row and "Last verification numbers"
→ commit (§4)
```

Never build two scenes before verifying the first. Scene boundaries are where pops
hide, because the end state of Snn must equal the start state of Sn+1. So **always
re-run the pop/cut tests on the previous scene plus the current one**.

## 3. Context hygiene

- **Don't read whole large files** when you need a part of them. `04_script.md` is about
  700 lines; read one scene. Read result files only for the strings you need.
- **Don't paste the full test output** into your reasoning. Read the summary line. If it
  fails, read the first failure only.
- **Write down what you learn before acting on it.** If you discover something non-obvious
  (a GSAP quirk, a font metric, a threshold that needed tuning), add a line to
  DECISIONS.md *before* moving on.
- **Update STATE.md at every transition**: starting an item, finishing one, hitting a
  blocker. Also update it before any command likely to take more than 2 minutes
  (`test:cuts` on the full timeline, `bun install`), because a summary may happen while you
  wait.
- **Long commands** (full-timeline cut test) run in the background. Don't poll; you'll
  be notified.
- If you notice the conversation has been summarised, run the session-start ritual
  again (§1) before your next edit.

## 4. Git hygiene

- Branch `theater`. Never push. Never force anything. Never amend a commit that is
  already in the log from a previous session.
- Stage explicitly: `git add presentation/theater .claude/skills/theater-*` (in M7, also
  `AGENTS.md`). **Never** `git add -A`, `git add .`, or `git commit -a`. The checkout has
  unrelated uncommitted work that belongs to the user.
- Before committing, run `git diff --cached --stat` and check that every path is inside
  the allowed set.
- Commit messages: `theater: S07 fork scene (facts/pops/cuts green)`,
  `theater: M2 done`, `theater: fix S11→S12 boundary pop`.
- Ignored and never committed: `node_modules/`, `dist/`, `review/`, `test-results/`,
  `.vite/`. Make sure `presentation/theater/.gitignore` covers
  them **before the first `bun install`**.

## 5. When stuck

- Three failed attempts at the same thing → mark ⚠ in STATE.md with: what you tried,
  the exact error or symptom, your best hypothesis. Move to the next independent item.
- Never loosen a verification threshold, skip a test, or add an exception, unless you
  record the evidence in DECISIONS.md: why the threshold is wrong, with the measured
  numbers.
- Questions only the user can answer (a missing fact, a creative call that conflicts
  with the script) → STATE.md → *Questions for the user*. Use a `data-todo` placeholder
  and keep going.

## 6. End of session or milestone

1. Run the full verification for everything touched this session.
2. Update STATE.md: Now, milestone table, scene rows, numbers.
3. Commit.
4. Tell the user in two to four plain sentences what is done, what's next, and anything
   blocked.
