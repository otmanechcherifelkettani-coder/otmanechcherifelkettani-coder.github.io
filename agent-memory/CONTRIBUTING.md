# Contributing to agent-memory

Every entry is injected into agents' context, and they act on it. Write for a reader who will follow you literally.

## When to add an entry

| You just… | Add a |
|---|---|
| Fixed something that took over 15 minutes to diagnose | `fix` |
| Did a multi-step operational task you'll do again (deploy, rotate, restore) | `runbook` |
| Settled on an approach the team should reuse, or avoid | `pattern` |
| Followed an entry and it was wrong | PR correcting it, or the "entry is wrong" issue |

Don't add an entry for something the code, a README, or a linter already enforces. Link to that instead.

## Flow

1. Branch: `git switch -c memory/<slug>`
2. Scaffold: `python3 scripts/memory.py new <runbook|pattern|fix> <slug> --owner @you`
3. Fill it in. Paste **real** error text into `## Symptom`, because that's what search matches.
4. `python3 scripts/memory.py index && python3 scripts/memory.py check`
5. Open a PR using the template. Evidence is required: link the incident, PR, session, or log line.
6. A CODEOWNER reviews it. Squash-merge.

Agents follow the same flow. An agent that learns a fix mid-task opens a PR and doesn't commit to `main`. A human approves before the fix reaches every other agent.

## Frontmatter

```yaml
id: kebab-case, same as the filename
title: Human-readable title
type: runbook | pattern | fix          # must match its folder
summary: Under 160 chars. Fixes: "<symptom> → <fix>". This is what agents see at startup.
tags: [service, error-code, tool]      # search weights tags highest
applies_to: [x-growth-agent]           # repos or systems it covers; [all] for global
owner: @handle or @org/team            # who reviews changes and re-verifies
status: draft | active | deprecated    # only active entries are loaded at startup
last_verified: YYYY-MM-DD              # date the steps were last run and worked
load: index | always                   # always = loaded in full every session; keep it rare and short
superseded_by: other-id                # with status: deprecated
```

## Keeping it true

- **Re-verify instead of re-dating.** Bump `last_verified` only after running the steps. `memory.py stale` lists entries older than 180 days.
- **Deprecate, don't delete.** Set `status: deprecated` and `superseded_by`. History stays readable, and old sessions' citations still resolve.
- **One entry per problem.** Search before adding. If an entry is close, improve it.
- **No secrets.** `check` rejects anything that looks like an API key, token or private key. If one lands in history, rotate it: removing it from the file isn't enough.
