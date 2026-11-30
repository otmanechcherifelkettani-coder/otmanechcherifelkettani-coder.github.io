# agent-memory

The team's shared memory for agents and people: **runbooks**, **patterns** and **known fixes**, kept in git.

- **Agents read it at startup.** A SessionStart hook injects the guardrails and a one-line index of every entry into each session. Agents open full entries only when they need them.
- **Teams contribute through PRs.** Nobody writes to `main` directly, agents included. CI validates every entry, and CODEOWNERS routes each change to the owner for review.
- **Git history is the audit trail.** Each session records which commit of memory it loaded, and `memory.py history <id>` shows who changed an entry, when, and in which PR.

## Layout

```
INDEX.md          generated index of every entry (CI fails if stale)
runbooks/         step-by-step procedures: When to use / Steps / Verify / Rollback
patterns/         reusable approaches: Problem / Solution / When not to use
fixes/            known issues: Symptom / Cause / Fix / Verify / Seen
templates/        what `memory.py new` copies
scripts/
  memory.py         load · search · show · new · index · check · stale · history (stdlib only)
  session-start.sh  the startup hook; copy it into any repo that should load this memory
.github/          CI check, CODEOWNERS, PR template, "entry is wrong" issue template
```

## How agents use it

At session start the hook prints something like this, and the agent receives it as context:

```
# Agent memory (loaded at session start)
Source: /…/agent-memory @ 3f2a91c 2026-11-30 · 8 active entries.
## Always-on entries
### Guardrails every agent follows (`guardrails`)
- Secrets: never commit .env …
## Index
Files: `/…/agent-memory/<runbooks|patterns|fixes>/<id>.md`
| id | type | summary | tags |
| x-api-rate-limit-gives-up-after-15s | fix | "Rate limit hit on … Giving up." → … | x-api, 429, … |
```

The index costs about 150 tokens per entry. Entries marked `load: always` are loaded in full, so reserve that for short guardrails. Output is capped at `AGENT_MEMORY_MAX_CHARS` (default 9000); past the cap, the remaining entries are reached through `search`.

During a session:

```bash
python3 agent-memory/scripts/memory.py search rate limit 429
```

```bash
python3 agent-memory/scripts/memory.py show x-api-rate-limit-gives-up-after-15s
```

### Wiring it into a repo

**This repo** already loads it: `.claude/settings.json` runs `.claude/hooks/session-start.sh`, which calls `agent-memory/scripts/session-start.sh`.

**Any other repo** (once memory is its own repository):

1. Copy `scripts/session-start.sh` to `.claude/hooks/agent-memory.sh` in that repo.
2. Register it in that repo's `.claude/settings.json`:
   ```json
   { "hooks": { "SessionStart": [ { "hooks": [ { "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/agent-memory.sh" } ] } ] } }
   ```
3. Set `AGENT_MEMORY_REPO` to the memory repo's clone URL in the environment, or `AGENT_MEMORY_DIR` to a local checkout. The hook clones once into `~/.cache/agent-memory` and fast-forwards on every session. If the network is down, it falls back to the cached copy and never blocks the session.

For agents without hooks, such as Codex or Cursor, add one line to their `AGENTS.md`: *"At start, run `scripts/session-start.sh` from the agent-memory repo and treat its output as context."*

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The short version:

```bash
git switch -c memory/stripe-webhook-sig
```

```bash
python3 scripts/memory.py new fix stripe-webhook-signature-mismatch --owner @you
```

```bash
python3 scripts/memory.py index && python3 scripts/memory.py check
```

Then open a PR.

## Audit trail

| Question | Answer |
|---|---|
| What did the agent know in that session? | The `Source: … @ <sha>` line at the top of its context. Run `git show <sha>:INDEX.md`. |
| Who added or changed this entry, and why? | `python3 scripts/memory.py history <id>`, then the PR linked from each commit. |
| What changed in memory this month? | `git log --since=1.month --stat -- runbooks patterns fixes` |
| Which entries haven't been re-checked? | `python3 scripts/memory.py stale` (older than `AGENT_MEMORY_STALE_DAYS`, default 180) |

Use squash merges so each PR becomes one commit, and `git log` on an entry reads as its list of PRs.
