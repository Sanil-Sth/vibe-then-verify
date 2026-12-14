#!/usr/bin/env python3
"""verify.py: the one and only check for Nishu.  Run:  python3 verify.py
Checks the project is valid: files, JSON fields, duplicate ids, image paths, secrets.
Prints a PASS / FAIL list and exits with code 1 if anything fails."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
results = []  # (ok, message)


def check(ok, msg):
    results.append((bool(ok), msg))
    return ok


def load_json(rel):
    try:
        data = json.loads((ROOT / rel).read_text(encoding="utf-8"))
        check(True, f"{rel} parses as JSON")
        return data
    except Exception as e:  # missing file or bad JSON
        check(False, f"{rel} parses as JSON ({e})")
        return None


# 1. required files ---------------------------------------------------------
REQUIRED = ["index.html", "README.md", "UNDERSTOOD.md", "verify.py",
            "data/words.json", "data/slang.json", "data/config.json",
            "styles/base.css", "styles/components.css", "styles/screens.css",
            "src/main.js", "src/test.js", "src/words.js", "src/storage.js", "src/speech.js"]
for rel in REQUIRED:
    check((ROOT / rel).is_file(), f"required file exists: {rel}")

# 2. words.json -------------------------------------------------------------
WORD_FIELDS = {"id", "word", "difficulty", "part_of_speech", "pronunciation", "meaning",
               "example", "synonym", "antonym", "origin", "quiz_options"}
words = load_json("data/words.json")
if isinstance(words, list):
    check(all(isinstance(w, dict) and set(w) == WORD_FIELDS for w in words),
          "words.json: every entry has exactly the required fields")
    ids = [w.get("id") for w in words]
    check(len(ids) == len(set(ids)), "words.json: no duplicate ids")
    names = [str(w.get("word", "")).lower() for w in words]
    check(len(names) == len(set(names)), "words.json: no duplicate words")
    check(all(isinstance(w.get("difficulty"), int) and 1 <= w["difficulty"] <= 10 for w in words),
          "words.json: difficulty is an integer from 1 to 10")
    check(all(isinstance(w.get("quiz_options"), list) and len(w["quiz_options"]) == 3 for w in words),
          "words.json: every word has exactly 3 quiz_options")
    check(all(isinstance(w.get("synonym"), list) and isinstance(w.get("antonym"), list) for w in words),
          "words.json: synonym and antonym are arrays")
    check(all(w.get("meaning") not in w.get("quiz_options", []) for w in words),
          "words.json: the right meaning is never one of the wrong options")

# 3. slang.json -------------------------------------------------------------
SLANG_FIELDS = {"id", "term", "english_equivalent", "meaning", "example", "vibe_check", "headline", "tone"}
slang = load_json("data/slang.json")
if isinstance(slang, list):
    check(all(isinstance(s, dict) and set(s) == SLANG_FIELDS for s in slang),
          "slang.json: every entry has exactly the required fields")
    ids = [s.get("id") for s in slang]
    check(len(ids) == len(set(ids)), "slang.json: no duplicate ids")
    check(all(s.get("tone") in {"playful", "positive", "negative", "neutral"} for s in slang),
          "slang.json: tone is playful, positive, negative or neutral")

# 4. config.json ------------------------------------------------------------
CONFIG_KEYS = {"scale_min", "scale_max", "start_level", "test_length",
               "daily_band_above", "retest_after_days", "editor_notes"}
config = load_json("data/config.json")
if isinstance(config, dict):
    check(set(config) == CONFIG_KEYS, "config.json: has exactly the required keys")
    notes = config.get("editor_notes", [])
    covered = set()
    shape_ok = isinstance(notes, list) and len(notes) == 10
    for n in notes if isinstance(notes, list) else []:
        if not (isinstance(n, dict) and set(n) == {"min_level", "max_level", "text"}):
            shape_ok = False
            continue
        covered.update(range(n["min_level"], n["max_level"] + 1))
    check(shape_ok, "config.json: editor_notes has 10 items shaped {min_level, max_level, text}")
    check(covered == set(range(config.get("scale_min", 1), config.get("scale_max", 10) + 1)),
          "config.json: editor_notes cover every level 1 to 10")

# 5. every image path used in the code exists --------------------------------
IMG = re.compile(r"""assets/[A-Za-z0-9_./-]+\.(?:png|webp|jpg|jpeg|gif|svg|ico)""")
CODE_EXT = {".html", ".css", ".js"}
code_files = [p for p in ROOT.rglob("*") if p.is_file() and p.suffix in CODE_EXT
              and not any(part in {"node_modules", "__pycache__", ".git"} for part in p.parts)]
missing, seen_paths = [], set()
for f in code_files:
    for m in IMG.finditer(f.read_text(encoding="utf-8", errors="ignore")):
        seen_paths.add(m.group(0))
        if not (ROOT / m.group(0)).is_file():
            missing.append(f"{m.group(0)} (in {f.relative_to(ROOT)})")
check(not missing, f"all {len(seen_paths)} image paths in the code exist" + (f"; MISSING: {missing}" if missing else ""))

# 6. no secrets or API keys (this script is skipped: it contains the patterns) ----
SECRET_PATTERNS = [
    r"sk-[A-Za-z0-9_-]{20,}", r"AKIA[0-9A-Z]{16}", r"AIza[0-9A-Za-z_-]{30,}", r"gh[pousr]_[A-Za-z0-9]{30,}",
    r"xox[abp]-[A-Za-z0-9-]{10,}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    r"(?i)(api[_-]?key|secret|token|password)\s*[:=]\s*['\"][^'\"\s]{8,}['\"]",
]
leaks = []
for f in ROOT.rglob("*"):
    if (not f.is_file() or f.name == "verify.py" or f.suffix in {".png", ".webp", ".jpg", ".ico"}
            or any(part in {"node_modules", "__pycache__", ".git"} for part in f.parts)):
        continue
    text = f.read_text(encoding="utf-8", errors="ignore")
    for pat in SECRET_PATTERNS:
        if re.search(pat, text):
            leaks.append(str(f.relative_to(ROOT)))
            break
check(not leaks, "no secrets or API keys found" + (f"; FOUND IN: {leaks}" if leaks else ""))

# 7. tidy folder -----------------------------------------------------------
junk = [str(p.relative_to(ROOT)) for p in ROOT.rglob("*")
        if p.name in {"__pycache__", "node_modules", ".DS_Store", "Thumbs.db"}]
check(not junk, "no pycache, node_modules or stray system files" + (f"; FOUND: {junk}" if junk else ""))

# report ---------------------------------------------------------------------
for ok, msg in results:
    print(("PASS  " if ok else "FAIL  ") + msg)
failed = sum(1 for ok, _ in results if not ok)
print(f"\n{len(results) - failed} passed, {failed} failed")
sys.exit(1 if failed else 0)
