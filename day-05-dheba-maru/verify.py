#!/usr/bin/env python3
"""verify.py: the one check for dheba.maru.  Run from the project folder:  python3 verify.py
Checks files, JSON, paths, the service worker list, the project rules and secrets.
Prints a PASS / FAIL list and exits with code 1 if anything fails."""
import csv
import json
import re
import shutil
import subprocess
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
results = []  # (ok, message)
SKIP_DIRS = {"node_modules", "__pycache__", ".git"}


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


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8", errors="ignore")


def all_files():
    return [p for p in ROOT.rglob("*") if p.is_file() and not any(part in SKIP_DIRS for part in p.parts)]


def code_only(text):
    """Drop // comment text so rules do not trip on explanations."""
    return "\n".join(re.sub(r"//.*$", "", line) for line in text.splitlines())


# 1. required files ---------------------------------------------------------
REQUIRED = ["index.html", "manifest.webmanifest", "sw.js", "project.json", "UNDERSTOOD.md",
            "styles/tokens.css", "styles/app.css",
            "src/main.js", "src/store.js", "src/money.js", "src/reports.js", "src/csv.js",
            "src/feedback.js", "src/wheel.js", "src/charts.js", "src/ui.js",
            "src/views/entry.js", "src/views/reports.js", "src/views/statement.js", "src/views/settings.js",
            "assets/sample-data.csv",
            "assets/logo/favicon.ico", "assets/logo/favicon-32.png", "assets/logo/apple-touch-icon.png",
            "assets/logo/icon-192.png", "assets/logo/icon-512.png",
            "assets/logo/icon-maskable-192.png", "assets/logo/icon-maskable-512.png",
            "assets/logo/logo-256.png"]
for rel in REQUIRED:
    check((ROOT / rel).is_file(), f"required file exists: {rel}")

# 2. project.json -----------------------------------------------------------
project = load_json("project.json")
if isinstance(project, dict):
    keys = {"day", "title", "description", "stack", "tags", "live_url", "ai_tools", "status"}
    check(set(project) == keys, "project.json: has exactly the required keys")
    check(project.get("day") == 5 and project.get("title") == "dheba.maru", "project.json: day 5, title dheba.maru")

# 3. manifest ---------------------------------------------------------------
manifest = load_json("manifest.webmanifest")
if isinstance(manifest, dict):
    check(manifest.get("name") == "dheba.maru" and manifest.get("short_name") == "dheba.maru",
          "manifest: name and short_name are dheba.maru")
    check(manifest.get("start_url") == "./" and manifest.get("scope") == "./", "manifest: start_url and scope are ./")
    check(manifest.get("display") == "standalone", "manifest: display is standalone")
    check(manifest.get("background_color") == "#121212" and manifest.get("theme_color") == "#121212",
          "manifest: background and theme colour are #121212")
    icons = manifest.get("icons", [])
    check(len(icons) == 4 and all((ROOT / i["src"]).is_file() for i in icons),
          "manifest: 4 icons (192, 512, maskable 192 and 512) and all files exist")
    check({i.get("purpose") for i in icons} == {"any", "maskable"}, "manifest: has both 'any' and 'maskable' icons")

# 4. index.html -------------------------------------------------------------
html = read("index.html") if (ROOT / "index.html").is_file() else ""
check("viewport-fit=cover" in html, "index.html: viewport has viewport-fit=cover")
check('name="theme-color"' in html, "index.html: has a theme-color meta tag")
check("manifest.webmanifest" in html, "index.html: links the manifest")
bad_links = [p for p in re.findall(r'(?:href|src)="([^"#]+)"', html)
             if not p.startswith("./") or not (ROOT / p[2:]).is_file()]
check(not bad_links, "index.html: every href/src is relative (./...) and the file exists"
      + (f"; BAD: {bad_links}" if bad_links else ""))

# 5. service worker ---------------------------------------------------------
if (ROOT / "sw.js").is_file():
    sw = read("sw.js")
    check("const CACHE = 'dheba-maru-v" in sw, "sw.js: has a versioned CACHE name")
    listed = re.findall(r"'(\./[^']*)'", sw)
    missing = [p for p in listed if p != "./" and not (ROOT / p[2:]).is_file()]
    check(not missing, "sw.js: every cached path exists" + (f"; MISSING: {missing}" if missing else ""))
    shipped = {str(p.relative_to(ROOT)).replace("\\", "/") for p in all_files()}
    exempt = {"sw.js", "assets/sample-data.csv", "project.json", "UNDERSTOOD.md", "verify.py", "README.md"}
    uncached = sorted(f for f in shipped - exempt if "./" + f not in listed)
    check(not uncached, "sw.js: every app file is precached" + (f"; NOT CACHED: {uncached}" if uncached else ""))
    check("./assets/sample-data.csv" not in listed, "sw.js: sample-data.csv is not precached")
    check("skipWaiting" in sw and "clients.claim" in sw and "caches.delete" in sw,
          "sw.js: uses skipWaiting, clients.claim and deletes old caches")

# 6. file limits ------------------------------------------------------------
js_files = [p for p in all_files() if p.suffix == ".js"]
check(len(js_files) <= 14, f"at most 14 JS files (found {len(js_files)})")
css_files = sorted(p.name for p in all_files() if p.suffix == ".css")
check(css_files == ["app.css", "tokens.css"], f"CSS is only tokens.css and app.css (found {css_files})")

# 7. every import resolves --------------------------------------------------
bad_imports = []
for f in js_files:
    for spec in re.findall(r"from\s+'([^']+)'", read(str(f.relative_to(ROOT)))):
        if spec.startswith("."):
            if not (f.parent / spec).resolve().is_file():
                bad_imports.append(f"{spec} (in {f.relative_to(ROOT)})")
        else:
            bad_imports.append(f"{spec} is not relative (in {f.relative_to(ROOT)})")
check(not bad_imports, "all JS imports are relative and resolve" + (f"; BAD: {bad_imports}" if bad_imports else ""))

# 8. project rules ----------------------------------------------------------
text_files = [p for p in all_files() if p.suffix in {".html", ".css", ".js"}]
abs_paths, external, inner_html, iso_date, storage_leak = [], [], [], [], []
for f in text_files:
    rel = str(f.relative_to(ROOT)).replace("\\", "/")
    raw = read(rel)
    code = code_only(raw) if f.suffix == ".js" else raw
    if re.search(r"""(?:href|src)=["']/(?!/)|from\s+['"]/|url\(\s*['"]?/(?!/)""", raw):
        abs_paths.append(rel)
    for m in re.finditer(r"https?://[^\s'\"<>)]+", code):
        if "w3.org" not in m.group(0):
            external.append(f"{m.group(0)} (in {rel})")
    if re.search(r"\.innerHTML|insertAdjacentHTML|outerHTML", code):
        inner_html.append(rel)
    if "toISOString(" in code and f.suffix == ".js":
        iso_date.append(rel)
    if "localStorage" in code and rel != "src/store.js" and rel != "sw.js":
        storage_leak.append(rel)
check(not abs_paths, "no absolute paths (all paths are relative)" + (f"; FOUND IN: {abs_paths}" if abs_paths else ""))
check(not external, "no CDN, web fonts or external URLs" + (f"; FOUND: {external}" if external else ""))
check(not inner_html, "no innerHTML (user text uses textContent)" + (f"; FOUND IN: {inner_html}" if inner_html else ""))
check(not iso_date, "no toISOString() (dates use local getters)" + (f"; FOUND IN: {iso_date}" if iso_date else ""))
check(not storage_leak, "only store.js touches localStorage" + (f"; FOUND IN: {storage_leak}" if storage_leak else ""))
if (ROOT / "src/main.js").is_file():
    check("register('./sw.js')" in read("src/main.js"), "main.js: registers ./sw.js with a relative path")

# 9. sample-data.csv --------------------------------------------------------
sample = ROOT / "assets/sample-data.csv"
if sample.is_file():
    try:
        rows = list(csv.reader(sample.read_text(encoding="utf-8-sig").splitlines(True)))
        check(rows[0] == ["id", "date", "time", "type", "amount", "tag", "remark", "method"],
              "sample-data.csv: header is id,date,time,type,amount,tag,remark,method")
        body = rows[1:]
        check(20 <= len(body) <= 30, f"sample-data.csv: about 25 rows (found {len(body)})")
        ids = [r[0] for r in body]
        check(len(ids) == len(set(ids)), "sample-data.csv: no duplicate ids")
        end = date(2026, 12, 20)
        dates = [date.fromisoformat(r[1]) for r in body]
        check(all(end - timedelta(days=35) <= d < end for d in dates),
              "sample-data.csv: all dates are in the 5 weeks before 2026-12-20")
        check(all(r[3] in {"expense", "income"} and r[4].isdigit() and int(r[4]) > 0 and r[7] in {"esewa", "cash", "bank"}
                  for r in body), "sample-data.csv: type, amount and method values are valid")
    except Exception as e:
        check(False, f"sample-data.csv is readable ({e})")

# 10. UNDERSTOOD.md ---------------------------------------------------------
if (ROOT / "UNDERSTOOD.md").is_file():
    u = read("UNDERSTOOD.md")
    heads = ["## 1.", "## 2.", "## 3.", "## 4.", "## 5.", "## Test yourself"]
    check(all(h in u for h in heads), "UNDERSTOOD.md: has all 5 sections and Test yourself")
    questions = re.findall(r"^\d+\.\s", u.split("## Test yourself")[-1], re.M)
    check(len(questions) == 10, f"UNDERSTOOD.md: 10 questions (found {len(questions)})")

# 11. every image path used in the code exists -------------------------------
IMG = re.compile(r"""assets/[A-Za-z0-9_./-]+\.(?:png|webp|jpg|jpeg|gif|svg|ico)""")
img_missing, seen = [], set()
for f in text_files:
    for m in IMG.finditer(read(str(f.relative_to(ROOT)))):
        seen.add(m.group(0))
        if not (ROOT / m.group(0)).is_file():
            img_missing.append(f"{m.group(0)} (in {f.relative_to(ROOT)})")
check(not img_missing, f"all {len(seen)} image paths in the code exist" + (f"; MISSING: {img_missing}" if img_missing else ""))

# 12. JS syntax (only if node is installed) ----------------------------------
node = shutil.which("node")
if node:
    bad = [str(f.relative_to(ROOT)) for f in js_files
           if subprocess.run([node, "--check", str(f)], capture_output=True).returncode != 0]
    check(not bad, "node --check passes on every JS file" + (f"; FAILED: {bad}" if bad else ""))
else:
    print("SKIP  node not found, JS syntax check not run")

# 13. no secrets or API keys (this script is skipped: it contains the patterns) --
SECRET_PATTERNS = [
    r"sk-[A-Za-z0-9_-]{20,}", r"AKIA[0-9A-Z]{16}", r"AIza[0-9A-Za-z_-]{30,}", r"gh[pousr]_[A-Za-z0-9]{30,}",
    r"xox[abp]-[A-Za-z0-9-]{10,}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    r"(?i)(api[_-]?key|secret|token|password)\s*[:=]\s*['\"][^'\"\s]{8,}['\"]",
]
leaks = []
for f in all_files():
    if f.name == "verify.py" or f.suffix in {".png", ".webp", ".jpg", ".ico"}:
        continue
    text = f.read_text(encoding="utf-8", errors="ignore")
    if any(re.search(p, text) for p in SECRET_PATTERNS):
        leaks.append(str(f.relative_to(ROOT)))
check(not leaks, "no secrets or API keys found" + (f"; FOUND IN: {leaks}" if leaks else ""))

# 14. tidy folder -----------------------------------------------------------
junk = [str(p.relative_to(ROOT)) for p in ROOT.rglob("*")
        if p.name in {"__pycache__", "node_modules", ".DS_Store", "Thumbs.db"}]
check(not junk, "no pycache, node_modules or stray system files" + (f"; FOUND: {junk}" if junk else ""))

# report ---------------------------------------------------------------------
for ok, msg in results:
    print(("PASS  " if ok else "FAIL  ") + msg)
failed = sum(1 for ok, _ in results if not ok)
print(f"\n{len(results) - failed} passed, {failed} failed")
sys.exit(1 if failed else 0)
