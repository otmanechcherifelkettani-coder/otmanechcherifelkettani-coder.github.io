# Agents

Before starting work, load the shared memory and treat its output as context:

```bash
agent-memory/scripts/session-start.sh
```

Search it before debugging or running an operational task: `python3 agent-memory/scripts/memory.py search <terms>`.
Propose new fixes or corrections on a branch with a PR (see `agent-memory/CONTRIBUTING.md`); never commit to `main`.
