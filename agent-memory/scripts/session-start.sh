#!/usr/bin/env bash
# Prints agent-memory's startup context on stdout; Claude Code adds a SessionStart hook's stdout to the
# session's context. Copy this file into any repo's .claude/hooks/ to give its agents the same memory.
#
# Where the memory comes from, first match wins:
#   AGENT_MEMORY_DIR   a local checkout of the memory repo
#   AGENT_MEMORY_REPO  a git URL; cloned to ~/.cache/agent-memory, fast-forwarded each session
#   (fallback)         the memory checkout this script sits in
#
# It never blocks a session: a failed fetch falls back to the cached copy, and any other failure prints nothing.
set -uo pipefail

dir="${AGENT_MEMORY_DIR:-}"
if [ -z "$dir" ] && [ -n "${AGENT_MEMORY_REPO:-}" ]; then
  dir="${XDG_CACHE_HOME:-$HOME/.cache}/agent-memory"
  if [ -d "$dir/.git" ]; then
    timeout 15 git -C "$dir" pull --ff-only --quiet 2>/dev/null \
      || echo "(agent-memory: could not update from $AGENT_MEMORY_REPO; using the cached copy)"
  else
    timeout 30 git clone --quiet --depth 50 "$AGENT_MEMORY_REPO" "$dir" 2>/dev/null || exit 0
  fi
fi
if [ -z "$dir" ]; then
  dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
fi
[ -f "$dir/scripts/memory.py" ] || exit 0
python3 "$dir/scripts/memory.py" --root "$dir" load 2>/dev/null || exit 0
