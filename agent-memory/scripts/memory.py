#!/usr/bin/env python3
"""agent-memory: a git repo of runbooks, patterns and known fixes that agents read at startup.

Stdlib only, so it runs anywhere an agent can run `python3`.

    memory.py load               print the startup context (what the SessionStart hook injects)
    memory.py search <terms...>  rank entries by title/summary/tags/body match
    memory.py show <id>          print one entry
    memory.py new <type> <slug>  scaffold an entry from templates/ (type: runbook|pattern|fix)
    memory.py index              regenerate INDEX.md
    memory.py check              validate every entry + INDEX.md freshness (CI runs this)
    memory.py stale              list entries whose last_verified is past the window
    memory.py history <id>       git log for one entry: who changed it, when, in which PR

Pass --root DIR to point at a memory checkout other than the one this script lives in.
"""
from __future__ import annotations

import argparse
import datetime as dt
import os
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path

TYPES = {"runbook": "runbooks", "pattern": "patterns", "fix": "fixes"}
STATUSES = {"active", "draft", "deprecated"}
LOAD_MODES = {"index", "always"}
REQUIRED = ["id", "title", "type", "summary", "tags", "owner", "status", "last_verified"]
SECTIONS = {
    "runbook": ["When to use", "Steps", "Verify"],
    "pattern": ["Problem", "Solution", "When not to use"],
    "fix": ["Symptom", "Cause", "Fix", "Verify"],
}
STALE_DAYS = int(os.environ.get("AGENT_MEMORY_STALE_DAYS", "180"))
MAX_CHARS = int(os.environ.get("AGENT_MEMORY_MAX_CHARS", "9000"))
SUMMARY_MAX = 160
ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
# Memory is shared and injected into every agent's context: refuse anything that looks like a credential.
SECRET_RES = [
    re.compile(p)
    for p in (
        r"sk-ant-[A-Za-z0-9_-]{20,}",
        r"sk-[A-Za-z0-9]{32,}",
        r"gh[pousr]_[A-Za-z0-9]{30,}",
        r"github_pat_[A-Za-z0-9_]{30,}",
        r"AKIA[0-9A-Z]{16}",
        r"xox[abpr]-[A-Za-z0-9-]{10,}",
        r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
        r"\b\d{8,10}:[A-Za-z0-9_-]{35}\b",  # Telegram bot token
    )
]
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")

DEFAULT_ROOT = Path(__file__).resolve().parent.parent


@dataclass
class Entry:
    path: Path
    meta: dict
    body: str
    errors: list[str] = field(default_factory=list)

    @property
    def id(self) -> str:
        return str(self.meta.get("id", self.path.stem))

    @property
    def tags(self) -> list[str]:
        t = self.meta.get("tags", [])
        return t if isinstance(t, list) else [str(t)]


# ---------------------------------------------------------------- parsing

def _scalar(v: str):
    v = v.strip()
    if v.startswith("[") and v.endswith("]"):
        return [_scalar(x) for x in v[1:-1].split(",") if x.strip()]
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "'\"":
        return v[1:-1]
    return v


def parse(path: Path) -> Entry:
    text = path.read_text(encoding="utf-8")
    lines = text.split("\n")
    if not lines or lines[0].strip() != "---":
        return Entry(path, {}, text, ["missing frontmatter (file must start with ---)"])
    try:
        end = next(i for i in range(1, len(lines)) if lines[i].strip() == "---")
    except StopIteration:
        return Entry(path, {}, text, ["unterminated frontmatter"])
    meta, errors = {}, []
    for n, line in enumerate(lines[1:end], start=2):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if ":" not in line:
            errors.append(f"line {n}: expected 'key: value'")
            continue
        k, v = line.split(":", 1)
        meta[k.strip()] = _scalar(v)
    return Entry(path, meta, "\n".join(lines[end + 1 :]).strip() + "\n", errors)


def entries(root: Path) -> list[Entry]:
    out = []
    for d in TYPES.values():
        for p in sorted((root / d).glob("*.md")):
            out.append(parse(p))
    return out


# ---------------------------------------------------------------- validation

def validate(root: Path, today: dt.date) -> tuple[list[str], list[str]]:
    errors, warnings = [], []
    seen: dict[str, Path] = {}
    for e in entries(root):
        rel = e.path.relative_to(root)
        errs = list(e.errors)
        m = e.meta
        for k in REQUIRED:
            if k not in m or m[k] in ("", []):
                errs.append(f"missing required field '{k}'")
        t = m.get("type")
        if t and t not in TYPES:
            errs.append(f"type '{t}' must be one of {sorted(TYPES)}")
        elif t and e.path.parent.name != TYPES[t]:
            errs.append(f"type '{t}' belongs in {TYPES[t]}/, not {e.path.parent.name}/")
        if "id" in m:
            if not ID_RE.match(e.id):
                errs.append(f"id '{e.id}' must be kebab-case")
            if e.id != e.path.stem:
                errs.append(f"id '{e.id}' must match filename '{e.path.stem}'")
            if e.id in seen:
                errs.append(f"duplicate id '{e.id}' (also {seen[e.id].relative_to(root)})")
            seen[e.id] = e.path
        if m.get("status") and m["status"] not in STATUSES:
            errs.append(f"status '{m['status']}' must be one of {sorted(STATUSES)}")
        if m.get("load", "index") not in LOAD_MODES:
            errs.append(f"load '{m['load']}' must be one of {sorted(LOAD_MODES)}")
        if "tags" in m and not isinstance(m["tags"], list):
            errs.append("tags must be a list: [a, b]")
        if len(str(m.get("summary", ""))) > SUMMARY_MAX:
            errs.append(f"summary is over {SUMMARY_MAX} chars (it goes into every agent's context)")
        if "owner" in m and not str(m["owner"]).startswith("@"):
            errs.append("owner must be a GitHub handle or team, e.g. @alice or @org/team")
        lv = m.get("last_verified")
        if lv:
            try:
                age = (today - dt.date.fromisoformat(str(lv))).days
                if age < 0:
                    errs.append(f"last_verified {lv} is in the future")
                elif age > STALE_DAYS and m.get("status") == "active":
                    warnings.append(f"{rel}: last verified {age} days ago — re-verify or deprecate")
            except ValueError:
                errs.append(f"last_verified '{lv}' must be YYYY-MM-DD")
        if t in SECTIONS:
            heads = {h.strip().lower() for h in re.findall(r"^##\s+(.+)$", e.body, re.M)}
            for s in SECTIONS[t]:
                if s.lower() not in heads:
                    errs.append(f"{t} needs a '## {s}' section")
        if m.get("status") == "deprecated" and not m.get("superseded_by") and not re.search(
            r"deprecat", e.body, re.I
        ):
            warnings.append(f"{rel}: deprecated without superseded_by or a note saying why")
        full = e.path.read_text(encoding="utf-8")
        for rx in SECRET_RES:
            if rx.search(full):
                errs.append(f"looks like a credential ({rx.pattern[:24]}…) — remove it, rotate it")
        for link in LINK_RE.findall(e.body):
            if re.match(r"^[a-z]+:", link) or link.startswith("#"):
                continue
            target = (e.path.parent / link.split("#")[0]).resolve()
            if not target.exists():
                errs.append(f"broken relative link: {link}")
        errors += [f"{rel}: {x}" for x in errs]
    sb = {e.id: e for e in entries(root)}
    for e in sb.values():
        s = e.meta.get("superseded_by")
        if s and s not in sb:
            errors.append(f"{e.path.relative_to(root)}: superseded_by '{s}' is not a known id")
    idx = root / "INDEX.md"
    if not idx.exists() or idx.read_text(encoding="utf-8") != render_index(root):
        errors.append("INDEX.md is out of date — run: python3 scripts/memory.py index")
    return errors, warnings


# ---------------------------------------------------------------- index / load

def _row(e: Entry) -> str:
    tags = ", ".join(e.tags)
    return f"| [{e.id}]({e.path.parent.name}/{e.path.name}) | {e.meta.get('type','')} | {e.meta.get('summary','')} | {tags} |"


def render_index(root: Path) -> str:
    es = [e for e in entries(root) if not e.errors]
    out = [
        "# Index",
        "",
        "<!-- Generated by scripts/memory.py index. Do not edit by hand; CI fails if this is stale. -->",
        "",
    ]
    for t, d in TYPES.items():
        group = [e for e in es if e.meta.get("type") == t and e.meta.get("status") != "deprecated"]
        out += [f"## {d.capitalize()} ({len(group)})", ""]
        if group:
            out += ["| id | type | summary | tags |", "|---|---|---|---|"]
            out += [_row(e) for e in group]
        else:
            out.append("_None yet._")
        out.append("")
    dep = [e for e in es if e.meta.get("status") == "deprecated"]
    if dep:
        out += ["## Deprecated", ""]
        out += [f"- [{e.id}]({e.path.parent.name}/{e.path.name}) → {e.meta.get('superseded_by','(no replacement)')}" for e in dep]
        out.append("")
    return "\n".join(out)


def _git(root: Path, *args: str) -> str:
    try:
        r = subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, timeout=10)
        return r.stdout.strip() if r.returncode == 0 else ""
    except (OSError, subprocess.SubprocessError):
        return ""


def version(root: Path) -> str:
    """The last commit that touched the memory, so a session can say exactly what it was told."""
    v = _git(root, "log", "-1", "--format=%h %cs", "--", ".") or "unversioned"
    if _git(root, "status", "--porcelain", "--", "."):
        v += " + uncommitted edits"
    return v


def render_load(root: Path) -> str:
    es = [e for e in entries(root) if not e.errors and e.meta.get("status") == "active"]
    cli = f"python3 {root / 'scripts' / 'memory.py'}"
    head = [
        "# Agent memory (loaded at session start)",
        "",
        f"Source: `{root}` @ {version(root)} · {len(es)} active entries.",
        "This is the team's shared, reviewed memory: runbooks, patterns and known fixes.",
        f"- Before operating, debugging or repeating a known task, check it: `{cli} search <terms>` or `{cli} show <id>`.",
        "- When you apply an entry, cite its id (\"per fix <id>\") so the session can be traced to the memory version above.",
        "- If an entry is wrong or you learn a new fix, propose it on a branch + PR "
        f"(`{cli} new fix <slug>`). Never commit to the memory's main branch directly.",
        "",
    ]
    always = [e for e in es if e.meta.get("load") == "always"]
    body = []
    if always:
        body.append("## Always-on entries")
        for e in always:
            # Demote the entry's headings so they nest under this section.
            text = re.sub(r"^(#{1,4}) ", lambda m: "#" * (len(m.group(1)) + 2) + " ", e.body.strip(), flags=re.M)
            body += ["", f"### {e.meta.get('title')} (`{e.id}`)", "", text]
        body.append("")
    rows = [
        f"| {e.id} | {e.meta.get('type','')} | {e.meta.get('summary','')} | {', '.join(e.tags)} |"
        for e in es
        if e.meta.get("load") != "always"
    ]
    idx = ["## Index", "", f"Files: `{root}/<runbooks|patterns|fixes>/<id>.md`", "",
           "| id | type | summary | tags |", "|---|---|---|---|"]
    text = "\n".join(head + body + idx)
    shown = 0
    for r in rows:
        if len(text) + len(r) + 200 > MAX_CHARS:
            break
        text += "\n" + r
        shown += 1
    if shown < len(rows):
        text += f"\n\n_{len(rows) - shown} more entries not shown (context budget). Use `search`._"
    return text + "\n"


# ---------------------------------------------------------------- commands

def find(root: Path, ident: str) -> Entry:
    for e in entries(root):
        if e.id == ident:
            return e
    sys.exit(f"no entry with id '{ident}'")


def cmd_search(root: Path, terms: list[str]) -> int:
    terms = [t.lower() for t in terms]
    scored = []
    for e in entries(root):
        title = str(e.meta.get("title", "")).lower()
        summ = str(e.meta.get("summary", "")).lower()
        tags = " ".join(e.tags).lower()
        body = e.body.lower()
        s = sum(5 * (t in tags) + 4 * (t in title) + 3 * (t in summ) + min(body.count(t), 5) for t in terms)
        if e.meta.get("status") == "deprecated":
            s //= 4
        if s:
            scored.append((s, e))
    if not scored:
        print("no matches — if you solve this, add it: memory.py new fix <slug>")
        return 1
    for s, e in sorted(scored, key=lambda x: -x[0])[:10]:
        flag = " [deprecated]" if e.meta.get("status") == "deprecated" else ""
        print(f"{s:>3}  {e.id}{flag}  ({e.meta.get('type')})  {e.meta.get('summary')}\n     {e.path}")
    return 0


def cmd_new(root: Path, typ: str, slug: str, title: str | None, owner: str | None) -> int:
    if typ not in TYPES:
        sys.exit(f"type must be one of {sorted(TYPES)}")
    if not ID_RE.match(slug):
        sys.exit("slug must be kebab-case, e.g. stripe-webhook-signature-mismatch")
    dest = root / TYPES[typ] / f"{slug}.md"
    if dest.exists():
        sys.exit(f"{dest} already exists")
    tpl = (root / "templates" / f"{typ}.md").read_text(encoding="utf-8")
    owner = owner or os.environ.get("AGENT_MEMORY_OWNER") or "@CHANGE-ME"
    tpl = (
        tpl.replace("{{id}}", slug)
        .replace("{{title}}", title or slug.replace("-", " ").capitalize())
        .replace("{{today}}", dt.date.today().isoformat())
        .replace("{{owner}}", owner)
    )
    dest.write_text(tpl, encoding="utf-8")
    print(f"created {dest}\nfill it in, then: python3 scripts/memory.py index && python3 scripts/memory.py check")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("load")
    sub.add_parser("index")
    sub.add_parser("check").add_argument("--strict", action="store_true", help="treat warnings as errors")
    sub.add_parser("stale")
    p = sub.add_parser("search"); p.add_argument("terms", nargs="+")
    p = sub.add_parser("show"); p.add_argument("id")
    p = sub.add_parser("history"); p.add_argument("id")
    p = sub.add_parser("new")
    p.add_argument("type"); p.add_argument("slug")
    p.add_argument("--title"); p.add_argument("--owner")
    a = ap.parse_args(argv)
    root = a.root.resolve()

    if a.cmd == "load":
        sys.stdout.write(render_load(root))
    elif a.cmd == "index":
        (root / "INDEX.md").write_text(render_index(root), encoding="utf-8")
        print(f"wrote {root / 'INDEX.md'}")
    elif a.cmd == "check":
        errors, warnings = validate(root, dt.date.today())
        for w in warnings:
            print(f"warning: {w}")
        for e in errors:
            print(f"error: {e}")
        n = len(entries(root))
        if errors or (a.strict and warnings):
            print(f"\n{len(errors)} error(s), {len(warnings)} warning(s) across {n} entries")
            return 1
        print(f"ok: {n} entries, {len(warnings)} warning(s)")
    elif a.cmd == "stale":
        _, warnings = validate(root, dt.date.today())
        stale = [w for w in warnings if "last verified" in w]
        print("\n".join(stale) or f"nothing older than {STALE_DAYS} days")
    elif a.cmd == "search":
        return cmd_search(root, a.terms)
    elif a.cmd == "show":
        print(find(root, a.id).path.read_text(encoding="utf-8"))
    elif a.cmd == "history":
        e = find(root, a.id)
        out = _git(root, "log", "--follow", "--format=%h %cs %an  %s", "--", str(e.path))
        print(out or "no git history (uncommitted, or not a git checkout)")
    elif a.cmd == "new":
        return cmd_new(root, a.type, a.slug, a.title, a.owner)
    return 0


if __name__ == "__main__":
    sys.exit(main())
