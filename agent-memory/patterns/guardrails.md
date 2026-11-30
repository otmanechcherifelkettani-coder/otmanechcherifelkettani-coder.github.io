---
id: guardrails
title: Guardrails every agent follows
type: pattern
summary: Non-negotiables loaded in full at every session start — secrets, branches, X ToS, dry-runs.
tags: [guardrails, security, git, x-growth-agent]
applies_to: [all]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: always
---

## Problem

Agents start each session with no memory of past incidents, so the same expensive mistakes repeat.

## Solution

- **Secrets:** never commit `.env`, `data/agent.db`, API keys or tokens. Add new variables to `.env.example` with a placeholder value.
- **Branches:** never push to `main`. Work on a branch and open a PR; the PR is the review and the audit trail.
- **X (Twitter):** never automate likes, follows or replies — it breaks X's ToS and gets the account suspended. See [suggestion mode](suggestion-mode-for-tos-restricted-actions.md).
- **Posting changes:** run `python main.py dry-run` in `x-growth-agent/` before merging anything that changes what or when it posts.
- **This memory:** if what you see contradicts an entry, say so and propose a fix via PR instead of silently diverging.

## When not to use

Never optional. Change this list only through a reviewed PR.
