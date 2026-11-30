---
id: x-api-rate-limit-gives-up-after-15s
title: X API rate-limit retries give up after ~15 seconds
type: fix
summary: "Rate limit hit on … Giving up." → backoff totals 15s but X windows are 15 min; lower DAILY_API_BUDGET, honor x-rate-limit-reset.
tags: [x-growth-agent, x-api, tweepy, rate-limit, 429, backoff]
applies_to: [x-growth-agent]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## Symptom

```
Rate limit hit on search_recent. Retrying in 1.0s (attempt 1/5)...
...
Rate limit hit on search_recent after 5 retries. Giving up.
```

Then that job quietly does nothing: no error, no suggestions. SETUP.md calls rate limits "normal, retries automatically", which is misleading.

## Cause

`_exponential_backoff` in [`tools/x_api.py`](https://github.com/otmanechcherifelkettani-coder/otmanechcherifelkettani-coder.github.io/blob/main/x-growth-agent/tools/x_api.py) sleeps 1, 2, 4 and 8 seconds (15 s total), then returns `None`. X rate-limit windows are 15 minutes, so retries almost never outlast a 429. Callers treat `None` as "no results".

## Fix

Short term: lower the read volume. `DAILY_API_BUDGET` in `.env` caps reads per day (code default 60, `.env.example` uses 40).

Proper fix (**not merged yet**): on `TooManyRequests`, read `e.response.headers["x-rate-limit-reset"]` (epoch seconds) and sleep until then, capped at 15 min. If the wait is longer than the cap, skip the job and log it as a rate-limit skip rather than returning empty results.

## Verify

Over 24 h, `grep -c "Giving up" agent.log` drops to 0, and the reply/engagement queues fill again.

## Seen

- 2026-11-30 — found by reading the code while seeding this repo.
