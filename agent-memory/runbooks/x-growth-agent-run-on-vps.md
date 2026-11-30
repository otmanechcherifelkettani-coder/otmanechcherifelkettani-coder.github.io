---
id: x-growth-agent-run-on-vps
title: Keep x-growth-agent running 24/7 on a VPS
type: runbook
summary: Start, check, stop and restart the scheduler on a server with nohup. State lives in SQLite, so restarts lose nothing.
tags: [x-growth-agent, vps, deploy, nohup, restart]
applies_to: [x-growth-agent]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## When to use

The agent should post while your laptop is closed, or it stopped on the server.

## Prerequisites

A small Linux VPS with the repo cloned and [go-live](x-growth-agent-go-live.md) steps 1–5 done there.

## Steps

1. `cd x-growth-agent && source venv/bin/activate`
2. Make sure only one copy runs: `pgrep -af "python main.py run"`. Two copies double-post.
3. `nohup python main.py run > agent.log 2>&1 &`

## Verify

`tail -f agent.log` shows the start banner, then `Running scheduled task: ...` lines at the scheduled times.

## Rollback

`pkill -f "python main.py run"`. All state is in `data/agent.db`; starting again resumes where it left off.
