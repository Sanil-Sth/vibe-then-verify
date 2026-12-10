#!/usr/bin/env python3
"""Create a new project folder from TEMPLATE/.

Usage:
    python scripts/new_day.py "Mingotype"
    python scripts/new_day.py "Markdown Previewer" --tier light --type web-static
    python scripts/new_day.py "Log Parser" --day 7 --type cli
"""
import argparse
import json
import re
import shutil
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "TEMPLATE"
TYPES = ["web-static", "web-fullstack", "cli", "desktop", "extension", "bot", "data", "other"]
TIERS = ["light", "standard", "deep"]


def slugify(text):
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "project"


def existing_days():
    days = []
    for p in ROOT.glob("day-*"):
        m = re.match(r"day-(\d+)-", p.name)
        if m and p.is_dir():
            days.append(int(m.group(1)))
    return days


def main():
    parser = argparse.ArgumentParser(description="Scaffold a new project folder.")
    parser.add_argument("title", help="Project title, e.g. 'Mingotype'")
    parser.add_argument("--day", type=int, help="Day number (default: next free number)")
    parser.add_argument("--tier", choices=TIERS, default="standard")
    parser.add_argument("--type", dest="ptype", choices=TYPES, default="web-static")
    args = parser.parse_args()

    if not TEMPLATE.is_dir():
        sys.exit("ERROR: TEMPLATE/ folder not found.")

    days = existing_days()
    day = args.day if args.day is not None else (max(days, default=0) + 1)
    if day in days:
        sys.exit(f"ERROR: day {day} already exists.")

    dest = ROOT / f"day-{day:02d}-{slugify(args.title)}"
    shutil.copytree(TEMPLATE, dest)

    replacements = {
        "{{DAY}}": str(day),
        "{{TITLE}}": args.title,
        "{{DATE}}": date.today().isoformat(),
    }
    for path in dest.rglob("*.md"):
        text = path.read_text(encoding="utf-8")
        for key, value in replacements.items():
            text = text.replace(key, value)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)

    pj = dest / "project.json"
    data = json.loads(pj.read_text(encoding="utf-8"))
    data.update({
        "day": day,
        "title": args.title,
        "type": args.ptype,
        "tier": args.tier,
        "date": date.today().isoformat(),
        "status": "in-progress",
    })
    with open(pj, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(f"Created {dest.relative_to(ROOT)}")
    print("Next: fill in prompts/01-PRD.md BEFORE you start prompting.")


if __name__ == "__main__":
    main()
