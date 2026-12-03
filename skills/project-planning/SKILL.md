---
name: project-planning
description: MVP-first planning for a new demo app. Use before building anything under apps/<slug>/.
---

# Project planning

Plan the smallest single-user demo that proves the idea, then stop.

## How to plan

1. Clarify the goal in one sentence and draw a single-user MVP boundary (what is in, what is out).
2. Decompose the work into outcome-oriented vertical slices. Each slice should be usable on its own.
3. Prefer prebuilt libraries over hand-rolled infrastructure.
4. Start from an official scaffold via `bunx create-*` (`create-next-app`, `create-vite`, `create-tanstack`, `create-expo`).
5. Before any install, write `bunfig.toml` with:

```toml
[install]
minimumReleaseAge = 259200
```

6. Pick one opinionated framework. Skip a framework for a one-screen utility.
7. Use the shadcn/ui minimalist preset via `bunx shadcn@latest init`. Add components only when a slice needs them.
8. Organize code by feature.
9. Tests only for critical logic. Git hooks only for formatting or other fast checks.
10. Defer everything that is off the MVP path.

## Output

Write `apps/<slug>/PLAN.md` with:

- Goal
- MVP (in) and outs
- Task list
- Stack, each choice with a one-line rationale
- Deferred items
