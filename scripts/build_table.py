#!/usr/bin/env python3
"""Regenerate the progress table in README.md from every day-*/project.json.

Usage:
    python scripts/build_table.py          # rewrite README.md
    python scripts/build_table.py --check  # exit 1 if README.md is out of date (used in CI)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"
TARGET = 30
START = "<!-- PROGRESS:START -->"
END = "<!-- PROGRESS:END -->"
STATUS = {
    "shipped": "✅ shipped",
    "in-progress": "🚧 in progress",
    "planned": "⏳ planned",
}


def cell(value):
    return str(value or "").replace("|", "\\|").replace("\n", " ").strip()


def load_projects():
    projects = []
    for pj in sorted(ROOT.glob("day-*/project.json")):
        try:
            data = json.loads(pj.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            continue  # check_structure.py reports invalid files
        if not isinstance(data, dict):
            continue
        data["_folder"] = pj.parent.name
        projects.append(data)

    def sort_key(p):
        day = p.get("day")
        return (day if isinstance(day, int) else 10**6, p["_folder"])

    projects.sort(key=sort_key)
    return projects


def links(p):
    parts = []
    if p.get("live_url"):
        parts.append(f"[Live]({p['live_url']})")
    if p.get("demo"):
        parts.append(f"[Demo]({p['demo']})")
    parts.append(f"[Docs]({p['_folder']}/docs/HOW_IT_WORKS.md)")
    return " · ".join(parts)


def build(projects):
    shipped = sum(1 for p in projects if p.get("status") == "shipped")
    lines = [f"**{shipped} / {TARGET} shipped**", ""]
    if not projects:
        lines.append("_No projects yet. Day 1 is coming._")
        return "\n".join(lines)

    lines.append("| Day | Project | What it does | Size | Stack | Links | Status | Learned |")
    lines.append("|---|---|---|---|---|---|---|---|")
    for p in projects:
        stack = p.get("stack") or []
        stack_text = ", ".join(stack) if isinstance(stack, list) else str(stack)
        row = [
            cell(p.get("day")),
            f"[{cell(p.get('title'))}]({p['_folder']})",
            cell(p.get("summary")),
            cell(str(p.get("tier", "")).capitalize()),
            cell(stack_text),
            links(p),
            STATUS.get(p.get("status"), cell(p.get("status"))),
            cell(p.get("learned")),
        ]
        lines.append("| " + " | ".join(row) + " |")
    return "\n".join(lines)


def render(text, table):
    pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.DOTALL)
    if not pattern.search(text):
        sys.exit(f"ERROR: markers {START} / {END} not found in README.md")
    block = f"{START}\n{table}\n{END}"
    return pattern.sub(lambda m: block, text, count=1)


def main():
    check = "--check" in sys.argv[1:]
    current = README.read_text(encoding="utf-8").replace("\r\n", "\n")
    updated = render(current, build(load_projects()))

    if check:
        if updated != current:
            print("ERROR: README.md progress table is out of date.")
            print("Run: python scripts/build_table.py")
            sys.exit(1)
        print("OK: progress table is up to date.")
        return

    if updated != current:
        with open(README, "w", encoding="utf-8", newline="\n") as f:
            f.write(updated)
        print("Updated README.md progress table.")
    else:
        print("README.md already up to date.")


if __name__ == "__main__":
    main()
