#!/usr/bin/env python3
"""Verify every day-*/ folder meets the "verified" definition of done.

Rules for ALL projects: folder name, required files, valid project.json.
Extra rules for status "shipped": docs filled in (no [[TODO]] left), a screenshot
in the README, a live URL or demo, non-empty stack and ai_tools.

Also fails if a .env file is present anywhere in the repo.

Usage:
    python scripts/check_structure.py
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOLDER_RE = re.compile(r"^day-(\d{2,})-[a-z0-9]+(?:-[a-z0-9]+)*$")
IMAGE_RE = re.compile(r"!\[[^\]]*\]\(([^)\s]+)[^)]*\)")
PLACEHOLDER = "[[TODO]]"
SKIP_DIRS = {".git", "node_modules", ".venv", "venv", "__pycache__", ".vercel"}

TYPES = {"web-static", "web-fullstack", "cli", "desktop", "extension", "bot", "data", "other"}
TIERS = {"light", "standard", "deep"}
STATUSES = {"planned", "in-progress", "shipped"}
REQUIRED_KEYS = [
    "day", "title", "summary", "type", "tier", "stack", "tags",
    "ai_tools", "live_url", "demo", "status",
]
REQUIRED_FILES = [
    "README.md",
    "project.json",
    "log.md",
    "prompts/01-PRD.md",
    "prompts/02-TRD.md",
    "prompts/03-PROMPTS.md",
    "prompts/04-REFLECTION.md",
    "docs/HOW_IT_WORKS.md",
    "docs/EXPLAIN_BACK.md",
]
# log.md is filled in over time, so it is exempt from the placeholder check.
FILLED_DOCS = [f for f in REQUIRED_FILES if f.endswith(".md") and f != "log.md"]


def is_str_list(value):
    return isinstance(value, list) and all(isinstance(x, str) for x in value)


def check_files(folder):
    return [f"missing file: {rel}" for rel in REQUIRED_FILES if not (folder / rel).is_file()]


def check_project(folder):
    errors = check_files(folder)

    m = FOLDER_RE.match(folder.name)
    if not m:
        errors.append("folder name must look like day-01-my-project (lowercase, hyphens)")

    pj = folder / "project.json"
    if not pj.is_file():
        return errors
    try:
        data = json.loads(pj.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return errors + [f"project.json is not valid JSON: {e}"]
    if not isinstance(data, dict):
        return errors + ["project.json must contain a JSON object"]

    for key in REQUIRED_KEYS:
        if key not in data:
            errors.append(f"project.json missing key: {key}")
    if errors and any("missing key" in e for e in errors):
        return errors

    if not isinstance(data["day"], int):
        errors.append("project.json: day must be an integer")
    elif m and int(m.group(1)) != data["day"]:
        errors.append(f"project.json day ({data['day']}) does not match folder number ({int(m.group(1))})")
    if data["type"] not in TYPES:
        errors.append(f"project.json: type must be one of {sorted(TYPES)}")
    if data["tier"] not in TIERS:
        errors.append(f"project.json: tier must be one of {sorted(TIERS)}")
    if data["status"] not in STATUSES:
        errors.append(f"project.json: status must be one of {sorted(STATUSES)}")
    for key in ("stack", "tags", "ai_tools"):
        if not is_str_list(data[key]):
            errors.append(f"project.json: {key} must be a list of strings")

    if data["status"] != "shipped":
        return errors

    # --- extra rules for shipped projects ---
    if not str(data.get("title", "")).strip():
        errors.append("shipped: title is empty")
    if not str(data.get("summary", "")).strip():
        errors.append("shipped: summary is empty")
    if not data["stack"]:
        errors.append("shipped: stack is empty")
    if not data["ai_tools"]:
        errors.append("shipped: ai_tools is empty")
    if not (data.get("live_url") or data.get("demo")):
        errors.append("shipped: need a live_url or a demo link")

    for rel in FILLED_DOCS:
        path = folder / rel
        if path.is_file() and PLACEHOLDER in path.read_text(encoding="utf-8"):
            errors.append(f"shipped: {rel} still contains {PLACEHOLDER}")

    readme = folder / "README.md"
    if readme.is_file():
        images = IMAGE_RE.findall(readme.read_text(encoding="utf-8"))
        if not images:
            errors.append("shipped: README.md has no screenshot (![alt](path))")
        for target in images:
            if not target.startswith(("http://", "https://", "data:")):
                if not (folder / target).is_file():
                    errors.append(f"shipped: README.md image not found: {target}")
    return errors


def find_env_files():
    found = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            if (name == ".env" or name.startswith(".env.")) and name != ".env.example":
                found.append(Path(dirpath, name).relative_to(ROOT))
    return found


def main():
    failed = False

    template = ROOT / "TEMPLATE"
    if not template.is_dir():
        print("ERROR: TEMPLATE/ folder is missing")
        failed = True
    else:
        for err in check_files(template):
            print(f"ERROR TEMPLATE: {err}")
            failed = True

    for env in find_env_files():
        print(f"ERROR: {env} must not be committed (use .env.example)")
        failed = True

    folders = sorted(p for p in ROOT.glob("day-*") if p.is_dir())
    if not folders:
        print("No day folders yet, nothing else to check.")
    seen = {}
    for folder in folders:
        errors = check_project(folder)
        m = FOLDER_RE.match(folder.name)
        if m:
            num = int(m.group(1))
            if num in seen:
                errors.append(f"duplicate day number {num} (also {seen[num]})")
            seen[num] = folder.name
        if errors:
            failed = True
            print(f"FAIL {folder.name}")
            for e in errors:
                print(f"   - {e}")
        else:
            print(f"OK   {folder.name}")

    if failed:
        print("\nStructure check failed.")
        sys.exit(1)
    print("\nStructure check passed.")


if __name__ == "__main__":
    main()
