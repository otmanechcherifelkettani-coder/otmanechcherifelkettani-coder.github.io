---
id: suggestion-mode-for-tos-restricted-actions
title: Suggestion mode for actions a platform forbids automating
type: pattern
summary: Agent researches and drafts; a human clicks. Use for likes/follows/replies on X and any action a platform's ToS bans bots from.
tags: [x-growth-agent, x-api, tos, human-in-the-loop, automation]
applies_to: [x-growth-agent]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## Problem

The highest-leverage growth actions on X (replies to large accounts, follows, likes) are the ones X's ToS forbids automating. Automating them gets the account suspended; skipping them stalls growth.

## Solution

Split the work: the agent does everything up to the action and stops.

1. The agent finds candidates and drafts the content, then writes it to a queue (SQLite `reply_suggestions` / `engagement_suggestions` tables).
2. A CLI command or Telegram message shows the queue (`python main.py replies`, `engagement`, `follow-report`, `mentions`).
3. A human takes the action by hand and marks it posted or skipped.

The code: [`tools/memory.py`](https://github.com/otmanechcherifelkettani-coder/otmanechcherifelkettani-coder.github.io/blob/main/x-growth-agent/tools/memory.py) (queue tables), [`agents/reply_guy.py`](https://github.com/otmanechcherifelkettani-coder/otmanechcherifelkettani-coder.github.io/blob/main/x-growth-agent/agents/reply_guy.py) (drafting).

## When not to use

For actions the platform's API explicitly allows automating, such as posting your own tweets on a schedule, suggestion mode only adds toil.

## Example

`TELEGRAM_MODE=true` extends this to original posts: content goes to Telegram for manual posting instead of straight to X.
