---
id: x-growth-agent-go-live
title: Take x-growth-agent from fresh clone to live
type: runbook
summary: Fresh clone → venv → .env → dry-run → init → run. Use for first setup or after moving to a new machine.
tags: [x-growth-agent, setup, deploy, dry-run]
applies_to: [x-growth-agent]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## When to use

First-time setup, a new laptop or VPS, or after wiping `venv/`.

## Prerequisites

- Python 3.11+.
- X API keys with **OAuth 1.0a Read and Write** enabled, and an Anthropic API key. See [SETUP.md](https://github.com/otmanechcherifelkettani-coder/otmanechcherifelkettani-coder.github.io/blob/main/x-growth-agent/SETUP.md) for where to get them.

## Steps

1. `cd x-growth-agent && python3 -m venv venv && source venv/bin/activate`
2. `pip install -r requirements.txt`
3. `cp .env.example .env`, then replace every `your_*_here` value. Set `TIMEZONE` deliberately: see [the blackout fix](../fixes/x-growth-agent-blackout-window-utc-vs-local.md).
4. `python main.py dry-run` — simulates 7 days and writes `dry_run_report.md`. Read it. Edit `persona.md` and repeat until the voice is right.
5. `python main.py init` — creates `data/agent.db` and checks the keys.
6. `python main.py run` — starts the scheduler. To keep it running when the terminal closes, see [run on a VPS](x-growth-agent-run-on-vps.md).

## Verify

`init` prints `set` in green for `ANTHROPIC_API_KEY` and all five `X_*` keys, then `X API client initialized successfully.` After `run`, the banner shows the `timezone=` you expect.

## Rollback

Stop with Ctrl-C (or `pkill -f "python main.py run"`). Delete posted tweets by hand on X; nothing else is published.
