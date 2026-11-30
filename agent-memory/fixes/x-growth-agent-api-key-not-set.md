---
id: x-growth-agent-api-key-not-set
title: init reports API keys NOT SET even though .env exists
type: fix
summary: "ANTHROPIC_API_KEY: NOT SET" / "X_API_KEY: NOT SET" from init → .env misnamed, still placeholders, or keys pasted with stray characters.
tags: [x-growth-agent, dotenv, env, setup, api-key]
applies_to: [x-growth-agent]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## Symptom

`python main.py init` prints:

```
ANTHROPIC_API_KEY: NOT SET — set this in .env
X_API_KEY: NOT SET
```

or every call fails with 401 Unauthorized.

## Cause

`main.py` calls `load_dotenv()`, which finds a file named exactly `.env` in `x-growth-agent/` or a parent. Common misses:

- The file is still `.env.example`, or macOS TextEdit saved it as `.env.txt` or `.env.rtf`.
- Values are still `your_*_here` placeholders. These count as "set" but return 401.
- The key was pasted with a trailing space or line break, or with smart quotes.

## Fix

1. `ls -la x-growth-agent/ | grep env` — you should see `.env` exactly.
2. `grep -n "your_.*_here" x-growth-agent/.env` — this should print nothing.
3. Rewrite each line as `KEY=value`, with no quotes and nothing after the value.
4. For X: after changing app permissions to Read and Write, **regenerate** the access token and secret. Old tokens keep their old permissions.

## Verify

`python main.py init` shows `set` in green for all six keys.

## Seen

- 2026-11-30 — the troubleshooting section of SETUP.md.
