# maitian-shop-desk — MVP plan

**Goal:** A single-user shop content desk that turns one product update into platform-specific captions, stages (never publishes) the posts, and shows a clearly labeled example stats board — a Bun+web slice of [麦田](https://github.com/CzzzzzzJ/mdldm-maitian) (`CzzzzzzJ/mdldm-maitian`, source [X post](https://x.com/czzzzzzJ_/status/2122266042491642027)).

Mirror the product idea only. Do **not** clone, vendor, or reuse the Node hub, Chrome plugin, CDP, NAS/`publish.json` pipeline, SQLite daemon, or Feishu. Caption limits come from `skills/maitian-publish/SKILL.md` in the 麦田 repo.

## Single-user MVP

**In**

- One compose form: product name, 3 short bullets, optional link, optional cover image (local preview only).
- Generate captions for **four** platforms, with 麦田 limits:
  - X — tweet body (treat Chinese as 2 units, 280 cap)
  - YouTube — title ≤100, description, no `<` `>`
  - Xiaohongshu — title ≤20, body, **no outbound links / CTA-to-DM**
  - Douyin — title ≤30, body, ≤5 hashtags, **no outbound links**
- Visible **Mock mode** by default. If `OPENAI_API_KEY` (or `LLM_API_KEY`) is set, the same `/api/captions` route may call an LLM; otherwise deterministic templates. Never require a secret to boot.
- Stage queue: `draft` → `staged` (“waiting for you to publish”). No network call to any social platform. Copy 麦田’s “fill, then you click” rule for every platform in this demo (even X/YouTube).
- Stats board for those four platforms: seeded 7-day plays / likes / followers, one sample “episode.” Banner: **Example data**.
- App lives only under `apps/maitian-shop-desk/`. From that folder: `bun install && bun run dev`.

**Out**

- Real login, CDP, Chrome extension, or actual publish/upload
- Feishu, NAS, conversion funnel, own-site, multi-account, Kuaishou
- Bilibili, 视频号, Instagram, Threads (keep the four above)
- Auth, video transcode / faststart checks, cover generation
- Forking 麦田 source

## Tasks (vertical slices)

1. **Boot** — Write `bunfig.toml` with `[install] minimumReleaseAge = 259200` *before* any install. Scaffold with official `bunx create-next-app` (App Router, TypeScript, Tailwind, ESLint, `src/`). Add shadcn/ui **minimalist** preset (New York, neutral; only Button, Card, Input, Textarea, Badge, Tabs, Table). Confirm `bun install && bun run dev` serves the app.
2. **Compose → captions** — Form + `/api/captions` + four editable caption cards. Mock path works with no env. Show a Mock-mode badge. Enforce limits in the UI (character counters, block links on XHS/Douyin).
3. **Stage, don’t publish** — Persist staged packs to `data/staged.json`. Queue lists items as “waiting for you to publish.” There is no Publish-to-network control; helper text explains the 麦田 rule. Refresh keeps the staged item.
4. **Example stats board** — Same page (or a tab): cards + a tiny 7-day table from `data/example-stats.json`. Always labeled example data. No live scrape.
5. **Validate** — README (`bun install && bun run dev`, mock vs optional key). One screenshot and one short video as specified. Two tight `bun test` cases only.

## Stack

| Choice | Why |
|---|---|
| Bun | Monorepo standard; one runtime for install, dev, and tests. |
| Next.js App Router (`bunx create-next-app`) | Official scaffold; one framework; Route Handler is the natural place for mock-or-LLM captions. |
| TypeScript + Tailwind | Default create-next-app; enough type safety for platform limits. |
| shadcn/ui minimalist (New York, neutral) | Small, consistent desk UI without a design system side quest. |
| JSON files under `data/` | No DB, no secrets, seed + staged state survive a refresh. |

## Folder layout

```
apps/maitian-shop-desk/
  PLAN.md  README.md  bunfig.toml  package.json
  data/example-stats.json  data/staged.json
  src/app/layout.tsx  src/app/page.tsx  src/app/api/captions/route.ts
  src/components/ui/          # shadcn only
  src/components/             # compose-form, caption-cards, stage-queue, stats-board, mock-badge
  src/lib/platforms.ts        # ids + limits
  src/lib/captions.ts         # mock templates + optional LLM
  src/lib/store.ts            # read/write staged.json
  src/lib/types.ts
  tests/captions.test.ts  tests/stage.test.ts
```

Keep the app self-contained in this folder (its own `package.json` and lockfile). Do not hoist installs to the monorepo root.

## Testing / hooks

Minimal. No Playwright tests, no extra git hooks.

- `tests/captions.test.ts` — mock generator respects per-platform limits and does not put links in Xiaohongshu/Douyin copy.
- `tests/stage.test.ts` — staging writes `staged` and never a `published-via-api` (or equivalent) status.

## Validation

- **Screenshot:** The desk in one frame — compose form, four caption cards, Mock-mode badge, stage queue (or empty state), and the stats board with an **Example data** label.
- **Video (short):** Enter a shop product update → Generate captions (mock, no key) → edit one card → Stage → queue shows “waiting for you to publish” → confirm nothing is sent to a social network → pan the example stats board.

## Deferred

Live platform publish and login; Feishu / daily scrape / 1-3-7 day review; conversion funnel; remaining 麦田 platforms; `publish.json` + NAS pipeline; cover/ffmpeg checks; auth; Cloudflare preview wiring.
