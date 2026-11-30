#!/usr/bin/env bash
# Loads the shared agent memory (runbooks, patterns, known fixes) into every Claude Code session.
# Set AGENT_MEMORY_REPO to use a dedicated memory repository instead of ./agent-memory.
set -uo pipefail
exec "${CLAUDE_PROJECT_DIR:-$(pwd)}/agent-memory/scripts/session-start.sh"
