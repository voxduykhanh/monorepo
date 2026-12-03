# Agent rules

This is a sticky monorepo for daily tech demos. Do not create a new repository.

- Only add or update an app under `apps/<slug>/`, plus its tracking entry in `tracking/`.
- Plan first. Read `skills/project-planning/SKILL.md`, then write `apps/<slug>/PLAN.md` before building.
- Use Bun for install, dev, and tests. Do not hoist app dependencies to the repo root.
- Before any install, give the app its own `bunfig.toml` containing:

```toml
[install]
minimumReleaseAge = 259200
```

- Every pull request must attach at least one screenshot and at least one video of the running app.
