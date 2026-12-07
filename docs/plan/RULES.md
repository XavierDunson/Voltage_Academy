# Voltage Academy: decisions and standing rules (from the project manager)

> Live chapter state is [STATUS.md](STATUS.md). This file is the standing decisions and the teaching rules. The backlog at the bottom is dated 2026-12-07; STATUS.md notes which of those lines are already done on `main`.

## Product
- Public, gamified electrical engineering course app in the style of boot.dev. Free for students.
- Audience: 17-18 year olds heading to college. Position it as a supplement to college, never a replacement. Keep the no-affiliation line in the app.
- Curriculum is aligned with (not affiliated with) a typical university BSEE sequence (UAH 2026-27). Never show course numbers or school names anywhere a learner can see.
- Digital Logic comes after DC circuits, not in parallel.

## Teaching rules (every chapter)
- Teach math from precalc level up, with short "pit stops" before new math.
- Tutor style: explain the thinking, guided steps that open one at a time, let the learner try, never just hand over answers.
- Three-rung hint ladder (nudge, method, set-up step). Hints never state the final value. Add a test that no hint contains the step's expected answer.
- "Show me" (worked solution) opens only after at least one attempt and voids that problem's XP.
- Boss bonus requires at least one boss step earned without "Show me".
- Numbers randomize per attempt; targeted wrong-answer messages for common mistakes.
- Heavy original vector art (art briefs go in art-briefs/chapter-NN.md for the visuals teammate). No copyrighted characters.
- Reuse Xavier's unit circle / polar tools and Oblique Triangle Builder where they fit.

## Design
- DESIGN.md at the repo root is a HARD ruleset (also .cursor/rules/design.mdc, alwaysApply). Every UI change follows it; every job spec requires it; every PR review checks it. PRs that break it are rejected.
- Use the shared tokens in src/ui/theme/tokens.css and units.ts and the kit in src/ui/kit/. No hard-coded colors. No chapter-specific checks in shared screens; use data or flags.

## Engineering
- Stack: React + Vite + TypeScript + Vitest, hash routing, static build. Lessons are data under src/course/; CHAPTERS order in catalog.ts is path order; progress keys are chapterId/lessonId and must not change.
- Each chapter in its own file under src/course/chapters/, minimal edits to catalog.ts and shared files, to avoid merge conflicts between parallel agents.
- Done criteria for a chapter job: chapter playable end to end, npm test and npm run build pass, screenshots at desktop (1440) and mobile (390) in the PR, PR body lists the DESIGN.md "Every PR must" checklist with how each item was met.

## Process
- Xavier merges every PR (no agent merges unless he grants standing permission).
- Never spend money or turn on paid services.
- Usage is tight: keep the number of agents running at once small and don't start new runs without Xavier's go-ahead.
- Before starting a chapter, check open PRs and branches (including antigravity/* branches) so two agents never build the same chapter.

## Known backlog (as of 2026-12-07)
- No CI workflow yet; add one (npm ci, npm test, npm run build) on pull requests.
- /#/preview unlock should be limited to dev builds.
- Leftover "UAH" mentions in README and a catalog.ts comment should be removed.
- Bundle is over 500 kB; consider code-splitting chapters.
- Sponsorship: a sponsor link (e.g. GitHub Sponsors) is not set up yet.
