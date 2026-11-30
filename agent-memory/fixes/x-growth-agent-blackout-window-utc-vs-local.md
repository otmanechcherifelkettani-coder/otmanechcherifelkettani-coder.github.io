---
id: x-growth-agent-blackout-window-utc-vs-local
title: Scheduled jobs silently skipped by the UTC blackout window
type: fix
summary: "Blackout window — skipping X" at 7–9 AM local → blackout is UTC but jobs run in TIMEZONE; shift blackout to local time.
tags: [x-growth-agent, scheduler, timezone, blackout, apscheduler]
applies_to: [x-growth-agent]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## Symptom

The morning brief never arrives. In summer, Mon/Wed/Fri threads and Tue/Thu tweets at 8:30 don't post either. The log shows:

```
Blackout window — skipping Telegram.morning_brief.
```

## Cause

Two clocks. [`orchestrator.py`](https://github.com/otmanechcherifelkettani-coder/otmanechcherifelkettani-coder.github.io/blob/main/x-growth-agent/orchestrator.py) schedules jobs with `CronTrigger(..., timezone=TIMEZONE)`, but `_in_blackout()` checks `datetime.now(timezone.utc).hour` against 1–7. Any local time that is 1–7 AM **UTC** is skipped.

With `TIMEZONE=Europe/Madrid` (the `.env.example` value):

| Job (local) | Winter, UTC+1 | Summer, UTC+2 |
|---|---|---|
| 07:55 morning brief | 06:55 UTC, skipped | 05:55 UTC, skipped |
| 08:30 thread/tweet | 07:30 UTC, runs | 06:30 UTC, skipped |
| 09:00 Saturday | 08:00 UTC, runs | 07:00 UTC, runs |

`Europe/London` loses the 07:55 brief in summer (BST).

## Fix

Check the blackout in the scheduler's timezone, so "1–7 AM" means local time as SETUP.md says:

```python
from zoneinfo import ZoneInfo

def _in_blackout() -> bool:
    tz = ZoneInfo(os.getenv("TIMEZONE", "UTC"))
    return BLACKOUT_START <= datetime.now(tz).hour < BLACKOUT_END
```

**Not merged yet.** Until it is, either set `TIMEZONE=UTC` and shift the cron hours, or accept the loss and move the brief to 08:05 or later.

## Verify

`python -c "import orchestrator as o; print(o._in_blackout())"` at 07:55 local prints `False`, and the next morning's log shows `Running scheduled task: Telegram.morning_brief`.

## Seen

- 2026-11-30 — found by reading the code while seeding this repo; not yet confirmed in production logs.
