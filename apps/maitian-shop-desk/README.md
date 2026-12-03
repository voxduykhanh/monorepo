# maitian-shop-desk

A single-user shop desk: one product update becomes four platform captions, a stage queue, and an example stats board. Staging never calls a social network.

From this folder:

```bash
bun install && bun run dev
```

Mock mode is the default and does not need a key. When `OPENAI_API_KEY` or `LLM_API_KEY` is set, `POST /api/captions` may call that model; otherwise it fills deterministic templates. The app still boots with neither variable set.
